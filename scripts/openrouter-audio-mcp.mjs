import { spawn } from "node:child_process";
import { createInterface } from "node:readline";
import { readFileSync } from "node:fs";

function loadDotEnv() {
  let source;
  try {
    source = readFileSync(new URL("../.env", import.meta.url), "utf8");
  } catch {
    console.error("OpenRouter audio MCP: .env is missing from the project root.");
    process.exit(1);
  }

  for (const rawLine of source.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const match = line.match(/^(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)$/);
    if (!match) continue;
    let value = match[2].trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    } else {
      value = value.replace(/\s+#.*$/, "").trim();
    }
    process.env[match[1]] = value;
  }
}

loadDotEnv();

if (!process.env.OPENROUTER_API_KEY?.trim()) {
  console.error("OpenRouter audio MCP: add OPENROUTER_API_KEY to the project .env file.");
  process.exit(1);
}

const models = [...new Set((process.env.OPENROUTER_SPEECH_MODELS ?? "")
  .split(",")
  .map((model) => model.trim())
  .filter(Boolean))];
const allowedModels = new Set(models);
const configuredDefault = process.env.OPENROUTER_DEFAULT_MODEL?.trim();
const defaultModel = configuredDefault && allowedModels.has(configuredDefault) ? configuredDefault : undefined;

if (configuredDefault && !defaultModel) {
  console.error("OpenRouter audio MCP: OPENROUTER_DEFAULT_MODEL is ignored because it is not in OPENROUTER_SPEECH_MODELS.");
}

function setModelEnum(schema) {
  const copy = structuredClone(schema ?? { type: "object", properties: {} });
  copy.type ??= "object";
  copy.properties ??= {};
  const modelKey = ["model", "model_id", "modelId"].find((key) => key in copy.properties) ?? "model";
  copy.properties[modelKey] = {
    ...(copy.properties[modelKey] ?? { type: "string" }),
    type: "string",
    enum: models,
    description: models.length ? "Must be one of OPENROUTER_SPEECH_MODELS in .env." : "No models are enabled. Add IDs to OPENROUTER_SPEECH_MODELS in .env.",
  };
  const required = new Set(copy.required ?? []);
  if (defaultModel) required.delete(modelKey);
  else required.add(modelKey);
  copy.required = [...required];
  return { schema: copy, modelKey };
}

const child = spawn("npx", ["-y", "@stabgan/openrouter-mcp-multimodal@5.1.3"], {
  cwd: process.cwd(),
  env: process.env,
  stdio: ["pipe", "pipe", "inherit"],
  shell: process.platform === "win32",
});

const pending = new Map();
let nextId = -1;
const upstreamLines = createInterface({ input: child.stdout });
upstreamLines.on("line", (line) => {
  let message;
  try { message = JSON.parse(line); } catch { return; }
  if (message.id !== undefined && pending.has(message.id)) {
    const { id, transform } = pending.get(message.id);
    pending.delete(message.id);
    if (message.result && transform) message.result = transform(message.result);
    if (id !== undefined) process.stdout.write(`${JSON.stringify({ ...message, id })}\n`);
  } else if (message.method) {
    process.stdout.write(`${JSON.stringify(message)}\n`);
  }
});

child.on("error", (error) => {
  console.error(`OpenRouter audio MCP: could not start upstream server: ${error.message}`);
  process.exit(1);
});
child.on("exit", (code) => {
  if (pending.size) {
    for (const [upstreamId, request] of pending) {
      if (request.id !== undefined) {
        process.stdout.write(`${JSON.stringify({ jsonrpc: "2.0", id: request.id, error: { code: -32000, message: `OpenRouter MCP exited (${code ?? "unknown"}).` } })}\n`);
      }
      pending.delete(upstreamId);
    }
  }
  process.exit(code ?? 0);
});

function sendLocal(id, result) {
  process.stdout.write(`${JSON.stringify({ jsonrpc: "2.0", id, result })}\n`);
}

function toolError(id, message) {
  sendLocal(id, { content: [{ type: "text", text: message }], isError: true });
}

function forward(message, transform) {
  const upstreamId = nextId--;
  pending.set(upstreamId, { id: message.id, transform });
  child.stdin.write(`${JSON.stringify({ ...message, id: upstreamId })}\n`);
}

const input = createInterface({ input: process.stdin });
input.on("line", (line) => {
  let message;
  try { message = JSON.parse(line); } catch { return; }
  if (message.id === undefined) {
    child.stdin.write(`${line}\n`);
    return;
  }

  if (message.method === "tools/list") {
    forward(message, (result) => ({
      ...result,
      tools: (result.tools ?? []).filter((tool) => ["search_models", "get_model_info", "text_to_speech"].includes(tool.name)).map((tool) => {
        if (tool.name === "search_models") {
          return {
            ...tool,
            description: "Lists only the speech models explicitly configured in OPENROUTER_SPEECH_MODELS in .env. Other catalog models are not available through this MCP.",
            inputSchema: { type: "object", properties: {}, additionalProperties: false },
          };
        }
        if (tool.name === "text_to_speech") {
          const constrained = setModelEnum(tool.inputSchema);
          return { ...tool, description: `${tool.description ?? "Generate speech."} Allowed models are restricted to OPENROUTER_SPEECH_MODELS in .env.`, inputSchema: constrained.schema };
        }
        if (tool.name === "get_model_info") {
          const constrained = setModelEnum(tool.inputSchema);
          return { ...tool, description: `${tool.description ?? "Get model details."} Only models in OPENROUTER_SPEECH_MODELS in .env are available.`, inputSchema: constrained.schema };
        }
        return tool;
      }),
    }));
    return;
  }

  if (message.method === "tools/call") {
    const name = message.params?.name;
    const args = message.params?.arguments ?? {};
    if (name === "search_models") {
      sendLocal(message.id, {
        content: [{ type: "text", text: models.length ? `Configured speech models (only these can be used):\n${models.map((model) => `- ${model}`).join("\n")}` : "No speech models are configured. Add comma-separated model IDs to OPENROUTER_SPEECH_MODELS in .env, then restart Codex." }],
      });
      return;
    }
    if (name === "get_model_info") {
      const requested = args.model ?? args.model_id ?? args.modelId;
      if (!allowedModels.has(requested)) {
        toolError(message.id, `Model '${requested ?? "(missing)"}' is not in OPENROUTER_SPEECH_MODELS in .env. Only configured speech models can be inspected or used.`);
        return;
      }
    }
    if (name === "text_to_speech") {
      const constrained = setModelEnum({ type: "object", properties: args });
      const requestedKey = ["model", "model_id", "modelId"].find((key) => key in args) ?? constrained.modelKey;
      const requested = args[requestedKey] ?? defaultModel;
      if (!allowedModels.has(requested)) {
        toolError(message.id, `Choose a model from OPENROUTER_SPEECH_MODELS in .env. Models outside that list are blocked.`);
        return;
      }
      const forwarded = { ...message, params: { ...message.params, arguments: { ...args, [requestedKey]: requested } } };
      forward(forwarded);
      return;
    }
  }

  forward(message);
});

process.stdin.on("end", () => child.stdin.end());
