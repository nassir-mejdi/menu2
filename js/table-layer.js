// The 3D dish drawn over the camera picture, for phones without Google/Apple AR (js/camera.js).
// The phone only tells which way it points, not where it is: the table is taken to be 45 cm below it.
import * as THREE from "three";
import { loadDish, roomLight, freeAll, plain, plainLight } from "./dish3d.js";
import { shadow } from "./ar-table.js";

const HEIGHT = 0.45, NEAR = 0.16, FAR = 0.95;

export async function layer(box, slug, tier, onLost) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true }), canvas = renderer.domElement;
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(60, 1, 0.05, 10), plate = new THREE.Group();
  let dead = false, raf = 0, dirty = true;
  const destroy = () => { if (dead) return; dead = true; cancelAnimationFrame(raf); removeEventListener("resize", resize); freeAll(scene); renderer.dispose(); canvas.remove(); };
  canvas.addEventListener("webglcontextlost", (e) => { e.preventDefault(); if (!dead) { destroy(); onLost(); } });
  function resize() {
    renderer.setSize(box.clientWidth, box.clientHeight, false);
    camera.aspect = box.clientWidth / box.clientHeight; camera.fov = camera.aspect < 1 ? 60 : 42; camera.updateProjectionMatrix(); dirty = true;
  }
  try {
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, tier === "lite" ? 1.25 : 2)); renderer.toneMapping = THREE.NeutralToneMapping;
    box.appendChild(canvas); resize(); addEventListener("resize", resize);
    const baked = Phone.dishes[slug].baked, lite = tier === "lite";
    if (lite) plainLight(scene); else roomLight(renderer, scene, baked ? 0.45 : 0.8, tier);
    const lamp = new THREE.DirectionalLight("#fff0dc", baked ? 1.2 : 2.2); lamp.position.set(-0.3, 1, 0.4); if (!lite) scene.add(lamp);
    camera.position.set(0, HEIGHT, 0); camera.rotation.set(-0.85, 0, 0); // like someone sitting, looking down at the plate
    plate.add(shadow()); scene.add(plate);
    const dish = await loadDish(slug, tier === "high" ? "mid" : tier); if (lite) plain(dish);
    plate.add(dish);
  } catch (e) { if (dead) return new Promise(() => {}); destroy(); throw e; }

  const goal = camera.quaternion.clone(), ray = new THREE.Raycaster(), table = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), v = new THREE.Vector3();
  const e = new THREE.Euler(), back = new THREE.Quaternion(-Math.SQRT1_2, 0, 0, Math.SQRT1_2), turn = new THREE.Quaternion(), Z = new THREE.Vector3(0, 0, 1);
  let first = true;
  const clamp = (p) => { const d = Math.hypot(p.x, p.z) || 1, k = Math.min(FAR, Math.max(NEAR, d)) / d; plate.position.set(p.x * k, 0, p.z * k); dirty = true; };
  function recenter() { // on the table, where the phone is looking
    camera.updateMatrixWorld(); ray.setFromCamera(new THREE.Vector2(0, -0.1), camera);
    if (ray.ray.direction.y > -0.15 || !ray.ray.intersectPlane(table, v)) v.copy(ray.ray.direction).setY(0).normalize().multiplyScalar(0.7);
    clamp(v); plate.rotation.y = Math.atan2(-plate.position.x, -plate.position.z); plate.scale.setScalar(1);
  }
  recenter();
  (function loop() {
    if (dead) return; raf = requestAnimationFrame(loop);
    if (camera.quaternion.angleTo(goal) > 0.0015) { camera.quaternion.slerp(goal, 0.25); dirty = true; }
    if (dirty) { dirty = false; renderer.render(scene, camera); }
  })();
  return {
    destroy, recenter, plate, camera,
    tilt(alpha, beta, gamma, screenAngle) {
      const r = Math.PI / 180;
      goal.setFromEuler(e.set(beta * r, alpha * r, -gamma * r, "YXZ")).multiply(back).multiply(turn.setFromAxisAngle(Z, -screenAngle * r));
      if (first) { first = false; camera.quaternion.copy(goal); recenter(); }
    },
    drag(dx, dy) {
      v.copy(plate.position).project(camera); if (v.z > 1) return recenter();
      ray.setFromCamera(new THREE.Vector2(v.x + 2 * dx / box.clientWidth, v.y - 2 * dy / box.clientHeight), camera);
      if (ray.ray.direction.y < -0.1 && ray.ray.intersectPlane(table, v)) clamp(v);
    },
    pinch(f) { plate.scale.setScalar(Math.min(2, Math.max(0.5, plate.scale.x * f))); dirty = true; },
    twist(a) { plate.rotation.y -= a; dirty = true; },
  };
}
