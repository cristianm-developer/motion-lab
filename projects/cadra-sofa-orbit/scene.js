import * as THREE from "/vendor/three/build/three.module.js";
import { GLTFLoader } from "/vendor/three/examples/jsm/loaders/GLTFLoader.js";
import { RoomEnvironment } from "/vendor/three/examples/jsm/environments/RoomEnvironment.js";
import { EffectComposer } from "/vendor/three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "/vendor/three/examples/jsm/postprocessing/RenderPass.js";
import { SSAOPass } from "/vendor/three/examples/jsm/postprocessing/SSAOPass.js";
import { OutputPass } from "/vendor/three/examples/jsm/postprocessing/OutputPass.js";

const WIDTH = 1280;
const HEIGHT = 720;
const DURATION = 8;
const authoredScene = await fetch("./scene.json").then((response) => response.json());
const composition = authoredScene.project.compositions[0];
const sceneNodes = composition.tracks.flatMap((track) => track.clips.map((clip) => clip.node));
const cameraNode = sceneNodes.find((node) => node.kind === "camera");
const sofaNode = sceneNodes.find((node) => node.id === "sofa");
const cameraKeys = cameraNode.transform.position.keyframes;

const scene = new THREE.Scene();
scene.background = new THREE.Color().setRGB(8, 8, 8);

const camera = new THREE.PerspectiveCamera(42, WIDTH / HEIGHT, 0.03, 100);
const lookTarget = new THREE.Vector3(0, 0.015, 0);

const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
renderer.setSize(WIDTH, HEIGHT, false);
renderer.setPixelRatio(1);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.VSMShadowMap;
renderer.toneMapping = THREE.AgXToneMapping;
renderer.toneMappingExposure = 1.05;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.setClearColor(0xffffff, 1);
document.body.prepend(renderer.domElement);

// Neutral studio room gives the supplied glTF metallic-roughness materials
// broad, soft reflections without replacing their original textures.
const pmrem = new THREE.PMREMGenerator(renderer);
pmrem.compileEquirectangularShader();
const room = new RoomEnvironment();
const roomTarget = pmrem.fromScene(room, 0.04);
scene.environment = roomTarget.texture;
scene.environmentIntensity = 0.58;
room.dispose();
pmrem.dispose();

function makeCyclorama() {
  const radialSegments = 128;
  const profile = [];
  const floorRadius = 8;
  const bendRadius = 3;
  const floorY = -0.151;
  const curveSteps = 48;
  const wallTop = 14;
  const floorSteps = 32;
  for (let step = 0; step <= floorSteps; step += 1) {
    profile.push([floorRadius * (step / floorSteps), floorY]);
  }
  for (let step = 0; step <= curveSteps; step += 1) {
    const angle = (Math.PI / 2) * (step / curveSteps);
    profile.push([floorRadius + bendRadius * Math.sin(angle), floorY + bendRadius * (1 - Math.cos(angle))]);
  }
  const wallBottom = floorY + bendRadius;
  const wallSteps = 24;
  for (let step = 1; step <= wallSteps; step += 1) {
    const t = step / wallSteps;
    profile.push([floorRadius + bendRadius, wallBottom + (wallTop - wallBottom) * t]);
  }

  const positions = [];
  const indices = [];
  for (const [radius, y] of profile) {
    for (let segment = 0; segment <= radialSegments; segment += 1) {
      const theta = (segment / radialSegments) * Math.PI * 2;
      positions.push(radius * Math.cos(theta), y, radius * Math.sin(theta));
    }
  }
  const row = radialSegments + 1;
  for (let ring = 0; ring < profile.length - 1; ring += 1) {
    for (let segment = 0; segment < radialSegments; segment += 1) {
      const a = ring * row + segment;
      const b = a + 1;
      const c = a + row;
      const d = c + 1;
      indices.push(a, b, c, b, d, c);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();

  const material = new THREE.MeshStandardMaterial({
    color: 0xfafaf8,
    roughness: 0.92,
    metalness: 0,
    side: THREE.DoubleSide,
  });
  const cyclorama = new THREE.Mesh(geometry, material);
  cyclorama.name = "Piso PBR y fondo curvo de estudio";
  cyclorama.receiveShadow = true;
  cyclorama.castShadow = false;
  return cyclorama;
}

const cyclorama = makeCyclorama();
scene.add(cyclorama);

const hemi = new THREE.HemisphereLight(0xf4f7ff, 0xb3aa9a, 0.82);
scene.add(hemi);

const key = new THREE.DirectionalLight(0xfff1df, 3.8);
key.position.set(-3.4, 2.8, 2.4);
key.target.position.set(0, 0, 0);
key.castShadow = true;
key.shadow.mapSize.set(2048, 2048);
key.shadow.camera.left = -2.3;
key.shadow.camera.right = 2.3;
key.shadow.camera.top = 2.3;
key.shadow.camera.bottom = -2.3;
key.shadow.camera.near = 0.1;
key.shadow.camera.far = 12;
key.shadow.bias = -0.00008;
key.shadow.normalBias = 0.018;
key.shadow.radius = 7;
scene.add(key, key.target);

const fill = new THREE.DirectionalLight(0xe5eeff, 0.65);
fill.position.set(3, 2.6, 2.1);
fill.target.position.set(0, 0.05, 0);
scene.add(fill, fill.target);

const rim = new THREE.DirectionalLight(0xffffff, 2.0);
rim.position.set(1.2, 3.1, -3.6);
rim.target.position.set(0, 0.04, 0);
scene.add(rim, rim.target);

const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
const ssao = new SSAOPass(scene, camera, WIDTH, HEIGHT);
ssao.kernelRadius = 10;
ssao.minDistance = 0.0005;
ssao.maxDistance = 0.16;
composer.addPass(ssao);
composer.addPass(new OutputPass());

const status = document.getElementById("status");
const loader = new GLTFLoader();
const asset = new URL(`./${sofaNode.assetRef}`, location.href).href;

const ready = new Promise((resolve, reject) => {
  loader.load(asset, (gltf) => {
    const sofa = gltf.scene;
    sofa.name = "Sofá original · transformación fija";
    // Keep the asset transform and all glTF PBR materials/textures untouched.
    sofa.position.set(0, 0, 0);
    sofa.rotation.set(0, 0, 0);
    sofa.scale.set(1, 1, 1);
    sofa.traverse((part) => {
      if (!part.isMesh) return;
      part.castShadow = true;
      part.receiveShadow = true;
      if (part.material) {
        part.material.envMapIntensity = 0.72;
        part.material.needsUpdate = true;
      }
    });
    scene.add(sofa);
    status.remove();
    resolve(sofa);
  }, undefined, reject);
});

function renderAt(seconds) {
  const frame = THREE.MathUtils.clamp(seconds * composition.fps, 0, composition.durationInFrames - 1);
  let right = cameraKeys.findIndex((key) => key.frame >= frame);
  if (right < 0) right = cameraKeys.length - 1;
  const left = Math.max(0, right - 1);
  const a = cameraKeys[left];
  const b = cameraKeys[right];
  const alpha = a.frame === b.frame ? 0 : (frame - a.frame) / (b.frame - a.frame);
  camera.position.fromArray(a.value).lerp(new THREE.Vector3(...b.value), alpha);
  camera.lookAt(new THREE.Vector3(...cameraNode.target));
  camera.updateMatrixWorld(true);
  composer.render();
}

window.__hf = {
  ready,
  render: renderAt,
  duration: DURATION,
  frameRate: 30,
};
