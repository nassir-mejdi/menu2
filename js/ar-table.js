// Our AR viewer for Android: finds the table, puts the dish down once, then keeps it there.
import * as THREE from "three";
import { loadDish, roomLight } from "./dish3d.js";
import { SpotFinder, Lock } from "./place.js";

export async function start(session, slug, tier, ui) {
  const tip = ui.querySelector(".ar-tip"), move = ui.querySelector(".ar-move"), close = ui.querySelector(".ar-x");
  const say = (t) => { if (tip.textContent !== t) tip.textContent = t; tip.hidden = !t; };
  for (const b of [move, close]) b.addEventListener("beforexrselect", (e) => e.preventDefault()); // a button tap is not a tap on the table
  close.onclick = () => session.end();

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.toneMapping = THREE.NeutralToneMapping;
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(60, 1, 0.05, 20);
  // the light pavlova has no light painted in it (the "-ar" file does), so it needs a stronger lamp
  const plain = tier === "lite" && !Phone.dishes[slug].baked;
  roomLight(renderer, scene, plain ? 0.8 : 0.5, tier);
  const lamp = new THREE.DirectionalLight("#fff0dc", plain ? 2.2 : 1.4); lamp.position.set(-0.3, 1, 0.4); scene.add(lamp);

  const ring = new THREE.Mesh(new THREE.RingGeometry(0.128, 0.14, 64).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.85 }));
  ring.visible = false; scene.add(ring);
  const plate = new THREE.Group(); plate.visible = false; plate.add(shadow()); scene.add(plate);

  let loaded = false, lock = null, anchor = null, asked = 0, tapped = false, last = 0, began = 0;
  const finder = new SpotFinder();
  session.addEventListener("end", () => { renderer.setAnimationLoop(null); renderer.dispose(); scene.traverse((o) => { if (o.isMesh) { o.geometry.dispose(); o.material.map?.dispose(); o.material.emissiveMap?.dispose(); o.material.dispose(); } }); });
  session.addEventListener("select", () => { if (!lock) tapped = true; }); // tap = put it here now. Once placed, touching does nothing.
  move.onclick = () => { lock = null; anchor?.delete?.(); anchor = null; asked++; plate.visible = false; move.hidden = true; tapped = false; began = 0; finder.reset(); };

  renderer.xr.enabled = true;
  if (tier === "lite") renderer.xr.setFramebufferScaleFactor(0.75); // fewer points to draw on weak phones
  renderer.xr.setReferenceSpaceType("local");
  await renderer.xr.setSession(session);
  // aim a little below the middle of the screen: that is where people look at the table
  const view = await session.requestReferenceSpace("viewer");
  const ray = new XRRay({ x: 0, y: 0, z: 0, w: 1 }, { x: 0, y: -0.12, z: -1, w: 0 });
  const hits = await session.requestHitTestSource({ space: view, offsetRay: ray, entityTypes: ["plane"] })
    .catch(() => session.requestHitTestSource({ space: view, offsetRay: ray }));

  (tier === "lite" ? loadDish(slug, "lite") : loadDish(slug, "ar", true)).then((dish) => { plate.add(dish); loaded = true; })
    .catch((e) => { console.error(e); say("Le plat n'a pas pu être chargé. Vérifiez la connexion."); });

  const m = new THREE.Matrix4(), up = new THREE.Vector3(), at = new THREE.Vector3();
  function put(spot, hit) {
    lock = new Lock(spot);
    // the dish faces the customer
    at.setFromMatrixPosition(renderer.xr.getCamera().matrixWorld);
    plate.rotation.y = Math.atan2(at.x - spot[0], at.z - spot[2]);
    plate.position.fromArray(spot); plate.visible = true; ring.visible = false; move.hidden = false; say("");
    const mine = ++asked;
    hit?.createAnchor?.().then((a) => { if (mine === asked && lock) anchor = a; else a.delete?.(); }, () => {}); // the phone keeps track of this spot
  }

  renderer.setAnimationLoop((now, frame) => {
    const t = now / 1000, dt = Math.min(t - last, 0.1); last = t;
    if (!frame) return;
    const space = renderer.xr.getReferenceSpace(), pose = frame.getViewerPose(space);
    const lost = !pose || pose.emulatedPosition;
    if (lock) {
      let mark = null;
      if (anchor && !lost) { const p = frame.getPose(anchor.anchorSpace, space); if (p) mark = [p.transform.position.x, p.transform.position.y, p.transform.position.z]; }
      plate.position.fromArray(lock.update(mark, dt));
      say(lost ? "Éclairez la table et bougez doucement le téléphone" : "");
    } else {
      began ||= t;
      const hit = lost ? null : frame.getHitTestResults(hits)[0], p = hit?.getPose(space);
      let spot = null;
      if (p) {
        m.fromArray(p.transform.matrix); up.setFromMatrixColumn(m, 1); at.setFromMatrixPosition(m);
        const far = at.distanceTo(new THREE.Vector3().setFromMatrixPosition(renderer.xr.getCamera().matrixWorld));
        if (up.y > 0.9 && far > 0.15 && far < 3) spot = at.toArray(); // flat, and at table distance
      }
      ring.visible = Boolean(spot);
      if (spot) {
        const { mean, ready } = finder.add(spot, t);
        ring.position.fromArray(mean);
        if (loaded && (ready || tapped)) put(mean, hit);
        else say(loaded ? "Gardez le téléphone immobile un instant…" : "Table trouvée, le plat arrive…");
      } else say(t - began > 7 ? "Éclairez bien la table et bougez doucement de gauche à droite" : "Pointez la table et bougez doucement le téléphone");
      tapped = tapped && Boolean(spot);
    }
    renderer.render(scene, camera);
  });
  return { get placed() { return Boolean(lock); }, plate, scene, renderer };
}

// soft shadow under the plate, so it looks like it touches the table
export function shadow() {
  const c = document.createElement("canvas"); c.width = c.height = 256;
  const g = c.getContext("2d"), r = g.createRadialGradient(128, 128, 50, 128, 128, 126);
  r.addColorStop(0, "rgba(0,0,0,.55)"); r.addColorStop(0.55, "rgba(0,0,0,.28)"); r.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = r; g.fillRect(0, 0, 256, 256);
  const s = new THREE.Mesh(new THREE.PlaneGeometry(0.37, 0.37).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false }));
  s.position.y = 0.0008; s.renderOrder = -1;
  return s;
}
