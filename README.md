# Federico — AR menu

A restaurant menu where customers can see a dish in 3D, at life size, on their own table before ordering. It runs in the phone's browser, with no app to install.

**Live site:** https://nassir-mejdi.github.io/menu2/

> **Test version.** Prices, dish names and plate sizes still have to be confirmed by the restaurant. The pages ask search engines not to list them.

## How it works for a customer

1. Open the menu on a phone.
2. Tap **Voir sur ma table** under a dish.
3. Allow the camera, point it at the table and move the phone slowly.
4. Hold the phone still for a moment. The dish appears and stays in place; **Déplacer le plat** (Android) moves it.

**Voir en 3D** shows the same dish without the camera.

| Device | What "Voir sur ma table" opens |
|---|---|
| iPhone / iPad (Safari, Chrome) | Apple AR Quick Look (`.usdz`) |
| Strong Android with AR (Chrome) | Our own AR viewer: the dish is placed once, then locked |
| Android browsers without WebXR | Google Scene Viewer (`-ar.glb`) |
| **Every other phone** | The camera with the dish on top (`js/camera.js`): drag, pinch, twist. The size is approximate |

"Voir en 3D" is chosen for speed first:

| Version | For | What it is |
|---|---|---|
| `img` | **All Android phones**, and phones without 3D | 36 photos around the dish: turns smoothly everywhere |
| `lite` | Older iPhones, and Android after "Essayer la 3D complète" | about 48k triangles, no reflections |
| `mid` | iPhones, strong Android phones after the same button | 110-185k triangles |
| `high` | Computers | 310-410k triangles |

If 3D runs below about 19 pictures a second, the page goes back to the photos by itself. Full AR on Android is only used on strong phones (8 GB memory, 8 cores, 1000+ pixels wide); others get the simple camera.

To see one on any device, add `&q=lite` (or `high`, `mid`, `img`) to a dish page address.

The browser needs one tap before it can open the camera; a website cannot do it by itself. AR also needs HTTPS, which GitHub Pages provides.

## Dishes in 3D

| Dish | Model name |
|---|---|
| Pavlova aux fruits rouges | `pavlova-three` |
| Burrata Pomodoro | `penne-burrata` |
| Penne pomodoro & burrata | `penne-pomodoro-burrata` |

The models are sculpted with code from reference photos (three.js and Blender). They are not scans of the real plates.

## Files

| Path | What it is |
|---|---|
| `index.html` | The menu |
| `dish-three.html` | 3D viewer of a dish (three.js) |
| `dish.html` | Old address, sends to `dish-three.html` |
| `404.html` | "Page not found" page |
| `js/menu.js` | **All dishes, descriptions and prices** |
| `js/app.js` | Draws the menu, search and buttons |
| `js/ar.js` | Opens the phone's AR camera |
| `js/ar-table.js` | Android AR viewer (WebXR) |
| `js/place.js` | Finds a steady spot and keeps the dish there |
| `js/fit.js` | Readable size when the phone is in "Desktop site" mode |
| `js/phone.js` | **List of 3D dishes** and choice of the version for this phone |
| `js/dish-page.js`, `js/spin.js` | The 3D page; the 36-photo version |
| `js/camera.js`, `js/table-layer.js` | Simple camera for phones without AR |
| `js/dish3d.js` | The 3D viewer |
| `js/dist/dish3d.js` | All 3D code packed into one file; do not edit |
| `fonts/` | The fonts (Open Font License) |
| `images/360/` | The 36 photos of each dish |
| `css/style.css` | Design |
| `models/` | 3D dishes, up to five files each |
| `vendor/three/` | Copy of three.js (MIT licence) |
| `_headers` | Settings used only by Netlify or Cloudflare |

Each dish has three files in `models/`: `<name>.glb` for the 3D viewer, `<name>-ar.glb` for Android AR and `<name>.usdz` for iPhone.

## Change a price or a dish

Edit `js/menu.js`:

```js
{ name: "Burrata Pomodoro", price: 34, desc: "Cœur de burrata, tomates cerises, basilic, aglio olio.",
  model: "penne-burrata", page: "dish-three.html?model=penne-burrata" }
```

- `price: null` shows "Prix sur demande".
- `model: null` means no 3D buttons.

The site updates a minute or two after the change is pushed.

## Add a 3D dish

1. Put its three files in `models/` (`<name>.glb`, `<name>-ar.glb`, `<name>.usdz`). Real size in metres, standing at height 0, with the name in lowercase and hyphens.
2. Add it to `DISHES` in `js/phone.js`, and set `model` and `page` in `js/menu.js`.
3. Add it to the lists in `tools/phones/make_lite_models.mjs` and `make_360_photos.mjs` (project folder on the PC), then run both.

## Change the 3D code

After a change in `js/dish3d.js`, `ar-table.js`, `table-layer.js` or `place.js`, run `sh tools/phones/build_js.sh`, then `node tools/phones/test_phones.mjs` (does it work?) and `node tools/phones/speed.mjs` (is it fast on a weak phone?).

## Run it on a computer

```
python -m http.server 5500
```

Then open http://localhost:5500. AR itself can only be tested on a phone, on the live site.

## If the dish does not appear

- Open the page in Safari or Chrome, not inside Instagram or Facebook.
- If the dish drifts, the phone is losing track of the table: add light and avoid covering the camera.
- Use a well-lit table with some texture; shiny or plain white surfaces are hard to detect.
- On Android, the phone must support [Google Play Services for AR](https://developers.google.com/ar/devices).

## Rights

The Federico name and menu belong to the restaurant. No licence is given to reuse the 3D models or texts.
