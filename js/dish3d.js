// All the 3D code of the site. Built into one file for every phone: see "Change the 3D code" in README.md.
import * as THREE from "three";
import { shadow } from "./ar-table.js";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { DRACOLoader } from "three/addons/loaders/DRACOLoader.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
export { start as arTable } from "./ar-table.js";
export { layer as tableLayer } from "./table-layer.js";

let loader = null;
export function loadDish(slug, tier, ar) {
  loader = loader || new GLTFLoader().setDRACOLoader(new DRACOLoader().setDecoderPath("vendor/three/addons/libs/draco/gltf/"));
  return loader.loadAsync(Phone.model(slug, tier, ar)).then((g) => g.scene);
}
/** soft light coming from everywhere; plain light on graphics chips that cannot make reflections */
export function roomLight(renderer, scene, strength, tier) {
  const gl = renderer.getContext();
  if (!gl.getExtension("EXT_color_buffer_float") && !gl.getExtension("EXT_color_buffer_half_float")) { scene.add(new THREE.HemisphereLight("#fff6ea", "#b9a58c", strength * 4)); return; }
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.03, 0.1, 100, { size: tier === "lite" ? 128 : 256 }).texture;
  scene.environmentIntensity = strength; pmrem.dispose();
}
export function freeAll(scene) {
  scene.traverse((o) => { if (o.isMesh) { o.geometry.dispose(); for (const k of ["map", "emissiveMap"]) o.material[k]?.dispose(); o.material.dispose(); } });
  scene.environment?.dispose();
}

/** Weak phones: the simplest possible drawing. No reflections, no live shadow; a painted light is shown as it is. */
export function plain(dish) {
  dish.traverse((o) => {
    if (!o.isMesh) return;
    const m = o.material, baked = m.emissiveMap;
    if (m.isMeshBasicMaterial) return;
    o.material = baked ? new THREE.MeshBasicMaterial({ map: baked, side: m.side }) : new THREE.MeshLambertMaterial({ vertexColors: m.vertexColors, color: m.color, side: m.side });
    m.dispose();
  });
}
export function plainLight(scene) {
  scene.add(new THREE.HemisphereLight("#fff4e6", "#a89a88", 2.1));
  const lamp = new THREE.DirectionalLight("#ffe8cc", 2.2); lamp.position.set(-0.3, 0.6, 0.15); scene.add(lamp);
}

/** The dish on its tablecloth. Resolves when it is on screen; onLost = the phone took the graphics memory back. */
export async function viewer(stage, slug, tier, calm, onLost) {
  const info = Phone.dishes[slug], lite = tier === "lite";
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: lite ? "default" : "high-performance" });
  const canvas = renderer.domElement;
  const scene = new THREE.Scene(), timers = {};
  let dead = false;
  function kill() { if (dead) return; dead = true; cancelAnimationFrame(timers.raf); timers.size?.disconnect(); timers.controls?.dispose(); freeAll(scene); renderer.dispose(); canvas.remove(); }
  canvas.addEventListener("webglcontextlost", (e) => { e.preventDefault(); if (!dead) { kill(); onLost("no graphics memory left"); } });

  try {
    let ratio = Math.min(devicePixelRatio || 1, lite ? 1.25 : 2);
    renderer.setPixelRatio(ratio);
    renderer.toneMapping = THREE.NeutralToneMapping;
    renderer.shadowMap.enabled = !lite;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.shadowMap.autoUpdate = false; // nothing moves but the camera: the shadow is drawn once
    stage.prepend(canvas);
    scene.background = new THREE.Color("#efe4d2");
    if (lite) { plainLight(scene); scene.add(shadow()); } else roomLight(renderer, scene, info.baked ? 0.42 : 0.5, tier);

    // warm restaurant lamp from the back left, like the photos (baked dishes already have their light: only reflections here)
    const key = new THREE.DirectionalLight("#ffe8cc", info.baked ? 1.5 : 2.3), px = 2048;
    key.position.set(-0.22, 0.42, -0.12); key.castShadow = true; key.shadow.mapSize.set(px, px);
    Object.assign(key.shadow.camera, { left: -0.18, right: 0.18, top: 0.18, bottom: -0.18, near: 0.1, far: 0.9 });
    key.shadow.radius = 7; key.shadow.normalBias = 0.0008; key.shadow.bias = -0.0002;
    const fill = new THREE.DirectionalLight("#ffe4cc", info.baked ? 0.25 : 0.7); fill.position.set(0.3, 0.25, 0.4);
    if (!lite) scene.add(key, fill);

    // the cloth from the photos, fading into the page colour
    const cloth = new THREE.Mesh(new THREE.CircleGeometry(0.62, 64), lite ? new THREE.MeshBasicMaterial({ map: clothTexture(info.cloth, 512, renderer), transparent: true })
      : new THREE.MeshStandardMaterial({ map: clothTexture(info.cloth, 1024, renderer), roughness: 1, transparent: true, envMapIntensity: 0.6 }));
    cloth.rotation.x = -Math.PI / 2; cloth.receiveShadow = true; cloth.renderOrder = -2; scene.add(cloth);

    const camera = new THREE.PerspectiveCamera(30, 1, 0.02, 5), controls = timers.controls = new OrbitControls(camera, canvas);
    controls.target.set(0, 0.02, 0); controls.enableDamping = true; controls.enablePan = false;
    controls.minDistance = 0.22; controls.minPolarAngle = 0.05; controls.maxPolarAngle = 1.42;
    controls.autoRotate = !calm; controls.autoRotateSpeed = 0.7;
    let touched = false, dirty = true;
    controls.addEventListener("start", () => { touched = true; controls.autoRotate = false; });
    controls.addEventListener("change", () => { dirty = true; });
    const resize = () => {
      const w = stage.clientWidth || 1, h = stage.clientHeight || 1, d = 0.60 * Math.max(1, 1.25 / (w / h)); // whole plate visible on any screen shape
      renderer.setPixelRatio(ratio); renderer.setSize(w, h, false);
      camera.aspect = w / h; camera.updateProjectionMatrix(); controls.maxDistance = Math.max(0.9, d);
      if (!touched) camera.position.setFromSphericalCoords(d, info.pol, controls.getAzimuthalAngle()).add(controls.target);
      dirty = true;
    };
    camera.position.setFromSphericalCoords(0.6, info.pol, 0).add(controls.target);
    resize();
    if (window.ResizeObserver) (timers.size = new ResizeObserver(resize)).observe(stage); else addEventListener("resize", resize);

    const dish = await loadDish(slug, tier);
    if (dead) return new Promise(() => {}); // lost while loading: onLost already moved on
    if (lite) plain(dish);
    dish.traverse((o) => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; if (o.material.emissiveMap) o.material.emissiveMap.anisotropy = 8; } });
    scene.add(dish);
    renderer.shadowMap.needsUpdate = true;
    renderer.render(scene, camera);

    // draws only when something moves; if the phone is slow, draws fewer points
    let last = performance.now(), time = 0, seen = 0;
    const loop = (t) => {
      if (dead) return;
      timers.raf = requestAnimationFrame(loop);
      const dt = t - last; last = t;
      controls.update(Math.min(dt, 100) / 1000);
      if (!dirty) return;
      dirty = false; renderer.render(scene, camera);
      if (++seen <= 3 || document.hidden) return; // the first pictures are always slower
      time += Math.min(dt, 1000);
      if (Phone.touch && (time > 900 && seen < 20)) { kill(); onLost("slow"); return; } // under about 19 pictures a second: back to the photos
      if (seen === 40) { if (time > 1300 && ratio > 0.8) { ratio = Math.max(0.75, ratio * 0.7); resize(); } seen = 3; time = 0; }
    };
    timers.raf = requestAnimationFrame(loop);
    window.__dish = { THREE, scene, camera, controls, renderer, cloth };
  } catch (e) { if (dead) return new Promise(() => {}); kill(); throw e; }
}

function clothTexture([R, G, B], n, renderer) {
  const c = document.createElement("canvas"); c.width = c.height = n;
  const g = c.getContext("2d"), im = g.createImageData(n, n);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const w = ((x >> 1) + (y >> 1)) % 2 ? 9 : -7, r = Math.random() * 26 - 13, i = 4 * (y * n + x);
    const q = Math.hypot(x / n - .5, y / n - .5) * 2, a = 1 - Math.min(1, Math.max(0, (q - .52) / .46));
    im.data[i] = R + w + r; im.data[i + 1] = G + w + r; im.data[i + 2] = B + w + r; im.data[i + 3] = 255 * a * a * (3 - 2 * a);
  }
  g.putImageData(im, 0, 0);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  return t;
}
