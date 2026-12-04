import fs from 'node:fs/promises';
import path from 'node:path';

const endpoint = 'http://127.0.0.1:3001/mcp';
const statePath = path.join(process.cwd(), '.mcp_session.json');
let state = {};
try { state = JSON.parse(await fs.readFile(statePath, 'utf8')); } catch {}

function payloadFrom(text) {
  const trimmed = text.trim();
  if (!trimmed) return null;
  if (trimmed.startsWith('{') || trimmed.startsWith('[')) return JSON.parse(trimmed);
  const data = trimmed.split(/\r?\n/).filter(line => line.startsWith('data:')).map(line => line.slice(5).trim());
  for (const item of data) {
    try { return JSON.parse(item); } catch {}
  }
  throw new Error(`MCP returned an unrecognized body: ${trimmed.slice(0, 300)}`);
}

async function post(message) {
  const headers = { 'Accept': 'application/json, text/event-stream', 'Content-Type': 'application/json' };
  if (state.sessionId) headers['Mcp-Session-Id'] = state.sessionId;
  const response = await fetch(endpoint, { method: 'POST', headers, body: JSON.stringify(message) });
  const sessionId = response.headers.get('mcp-session-id');
  if (sessionId) state.sessionId = sessionId;
  if (message.id !== undefined) state.requestId = Math.max(state.requestId || 0, Number(message.id));
  await fs.writeFile(statePath, JSON.stringify(state));
  const body = await response.text();
  if (!response.ok) throw new Error(`HTTP ${response.status}: ${body.slice(0, 1000)}`);
  return payloadFrom(body);
}

async function init() {
  if (state.initialized) return;
  const result = await post({ jsonrpc: '2.0', id: 1, method: 'initialize', params: {
    protocolVersion: '2025-03-26', capabilities: {}, clientInfo: { name: 'codex-local-excalimate', version: '1.0.0' }
  }});
  state.serverInfo = result?.result?.serverInfo || null;
  state.protocolVersion = result?.result?.protocolVersion || null;
  await post({ jsonrpc: '2.0', method: 'notifications/initialized' });
  state.initialized = true;
  await fs.writeFile(statePath, JSON.stringify(state));
}

const [command, ...rest] = process.argv.slice(2);
await init();
if (command === 'tools') {
  const result = await post({ jsonrpc: '2.0', id: (state.requestId || 1) + 1, method: 'tools/list', params: {} });
  console.log(JSON.stringify(result, null, 2));
} else if (command === 'call') {
  const [name, argsText = '{}'] = rest;
  if (!name) throw new Error('Usage: node .mcp_client.mjs call TOOL_NAME JSON_ARGS');
  const result = await post({ jsonrpc: '2.0', id: (state.requestId || 1) + 1, method: 'tools/call', params: { name, arguments: JSON.parse(argsText) } });
  console.log(JSON.stringify(result, null, 2));
} else if (command === 'callfile') {
  const [name, inputPath] = rest;
  if (!name || !inputPath) throw new Error('Usage: node .mcp_client.mjs callfile TOOL_NAME INPUT_JSON_PATH');
  const args = JSON.parse(await fs.readFile(path.resolve(inputPath), 'utf8'));
  const result = await post({ jsonrpc: '2.0', id: (state.requestId || 1) + 1, method: 'tools/call', params: { name, arguments: args } });
  console.log(JSON.stringify(result, null, 2));
} else {
  throw new Error('Usage: node .mcp_client.mjs tools | call TOOL_NAME JSON_ARGS | callfile TOOL_NAME INPUT_JSON_PATH');
}
