# Gali No. 6

[Original public walk](https://gali-the-witching-hour.olivesycamore64.chatgpt.site/) · [Making of Gali](https://gali-the-witching-hour.olivesycamore64.chatgpt.site/making-of/)

Mum sent you out for tea leaves this morning. Each time you pass the same door, hours slip by. Find your way to the Market through the looping lanes of an old North Indian neighbourhood.

## Play

Use a desktop browser with headphones. Click Play to capture the mouse. Walk with W A S D, hold Shift to run and press Esc to pause. Read the two painted signs on the left. The first Loop is normal.

- If everything is normal, climb the steps and enter the Gate.
- If you spot an Anomaly, turn back and follow the lanterns and painted arrows around the pillar. The return passage opens as you round the bend.
- Six correct Calls in a row open the route to the Market. Walk past the chai stall to finish. A wrong Call resets the Gali Number. Time advances either way.

The Found List and counts of correct and missed Calls for each Anomaly are stored locally in the browser under `gali6.calls`. Storage restrictions can prevent saving. The separate Test Mode leaves these records untouched.

Explore keeps the original five-lane walk and Day/Night switch. Use Title to return.

The offline build includes [Noto Sans Devanagari](assets/fonts/OFL.txt), [Fraunces](assets/fonts/FRAUNCES-OFL.txt), [models by 周芸儀 and Microsoft Rocketbox](assets/models/README.md), and [sound effects](assets/audio/README.md).

## The making of Gali

Our **C++ path tracer** follows light as it bounces between walls and paving. It captures the subtle light around ledges and doorways that our original 20 cm grid missed.

### Shuttered shops

| Early build | Current build |
| --- | --- |
| ![Early lane with bright silver motorcycle parts and matching shutters](making-of/shops-early.webp) | ![Current lane with a dustier motorcycle, deeper doorways and sunlit paving](making-of/shops-day.webp) |

### The shrine steps

| Early build | Current build |
| --- | --- |
| ![Early stone steps between blue walls with a shrine on the right](making-of/steps-early.webp) | ![Sunlight falling across the worn steps and the wall below the shrine](making-of/steps-day.webp) |

## Build your own prototype

Clone or download the repository and use it as a working example. If you’re using a coding agent, give it access to the checkout and describe the neighbourhood and experience you want to build. Start with the [source guide](#source-guide) to find the scene, rendering, and navigation code.

### What made the visuals work

1. **Set the scale and camera first.** Block out the lanes, door recesses and stair heights before tuning materials. Gali uses five fixed viewpoints so we can compare framing, lighting and material changes from the same camera. [Scene code](src/scene/) · [Camera presets](src/player/views.js)
2. **Bake bounced light onto surfaces.** Our early 20 cm lighting grid missed details around doorways and stair edges. The offline C++ path tracer follows light as it bounces through the static scene and stores the result in a 1536 × 1536 lightmap. The browser samples that lightmap alongside directional lighting probes while you walk. This gives a static scene detailed indirect light without tracing paths on every frame. Press **G** in the walk to see what the baked lighting adds. [C++ tracer](tools/lighting/trace.cpp) · [Bake instructions](#rebuild-the-lighting-after-scene-edits)
3. **Ground props with contact shading and local materials.** We bake extra occlusion where tyres meet the street and around fine geometry such as engine parts. Texture atlases and material settings distinguish dusty metal, worn paint and wet paving. Compare the early and current shuttered-shop views above to see these choices together. [Ground contact bake](tools/lighting/contacts.mjs) · [Fine-geometry occlusion bake](tools/lighting/occlusion.mjs) · [Material shaders](src/render/shaders.js)
4. **Light both moods from the same camera.** Night uses a dim blue version of the daylight bake as a starting point, then adds pools of light under the lamps and depth-aware mist. Use **T** at a fixed viewpoint to judge whether steps, doorways and the path forward still read clearly in both modes. [Renderer](src/render/renderer.js) · [Lighting and mist shaders](src/render/shaders.js)

### Compare the five viewpoints

These screenshots show the same five viewpoints in Day and Night mode. Press **1** through **5** in the walk to visit them.

| Key | Location | Afternoon | Midnight |
| --- | --- | --- | --- |
| 1 | Dark passage | [Day](screenshots/Day/01-Passage.png) | [Night](screenshots/Night/01-Passage.png) |
| 2 | Hand pump | [Day](screenshots/Day/02-Pump.png) | [Night](screenshots/Night/02-Pump.png) |
| 3 | Shuttered shops | [Day](screenshots/Day/03-Shutters.png) | [Night](screenshots/Night/03-Shutters.png) |
| 4 | Shrine steps | [Day](screenshots/Day/04-Steps.png) | [Night](screenshots/Night/04-Steps.png) |
| 5 | Market | [Day](screenshots/Day/05-Market.png) | [Night](screenshots/Night/05-Market.png) |

## Run this version

From the repository root, use Node.js 22 or newer. The baked lighting and Three.js are included.

```sh
node tools/verify.mjs
node tools/pack.mjs
```

Open `dist/Gali.html` in a WebGL 2 browser. The packer writes `Gali.html` and `Making of Gali.html` to the ignored `dist/` directory, replacing existing files with those names. Open the making-of page separately to compare the builds. Its **Enter the walk** link opens the walk. The walk has no link back to the comparison. During development, you can also serve the repository root over HTTP and open `index.html`.

Night reuses the daylight bake as a dim blue moonlight approximation. Five suspended lamps join the six original lights. Play adds four warm Market lamps. A depth-aware mist pass adds halos and a moving ground layer.

## Build for web hosting

Run `node tools/web.mjs` and serve `dist/web/` as the site root. The build verifies lossless gzip copies of the baked lighting and character data. Serve the `.bin.gz` files as static bytes without adding a Content-Encoding header. The browser decompresses them while loading. The original binaries remain available as a fallback. Rebuild after changing the source or assets.

## Test individual Anomalies

Run `node tools/pack.mjs --test` and open `dist/Gali-Test.html`. Choose any of the 29 Anomalies or the normal Dog. Each selection starts near the relevant spot and offers the applicable times of day. Use the bracket keys to switch, R to restart and the 5× speed button to toggle faster walking. Drag to look around. This build runs independently of Play and never writes to the Found List.

## Explore

Select Day or Night in the top right or press T. Both modes share the same camera and walk. Day restores the afternoon market sounds. Night starts by default.

- Press Space to start or pause the guided route. Use 1 through 5 for the five reference viewpoints. A complete guided walk takes about 73 seconds at normal simulation speed.
- Move with W A S D, or the up and down arrows. Drag to look around. The left and right arrows turn. E looks up and C looks down. Hold left Shift to walk faster.
- On touchscreens, drag the left side to move and the right side to look.
- Walking enables synthesized stereo whispers, distant wails, wind and footsteps. Stop to hear two more steps behind you. G compares the baked diffuse lighting against a basic sky fill and holds exposure while disabled. M toggles sound, F toggles full screen, H shows controls. Move the pointer to bring back the controls.

## Rebuild the lighting after scene edits

Use Node.js 22 or newer from this directory. Rebuilding the surface lightmap also requires a C++17 compiler. No npm installation is needed.

```sh
clang++ -std=c++17 -O3 -ffast-math -pthread tools/lighting/trace.cpp -o /tmp/gali-trace
node tools/lighting/export.mjs | /tmp/gali-trace 48 assets/lighting/surface.bin
node tools/lighting/bake.mjs 640
node tools/lighting/contacts.mjs
node tools/lighting/occlusion.mjs
node tools/verify.mjs
node tools/pack.mjs
```

These commands compile the tracer and rebuild the six buffers in `assets/lighting/` after scene edits. The verification script checks buffer integrity, atlas sizes, obstacle and wall constraints, and guided walks from every camera at five simulation rates.

## Repository layout

| Path | Contents |
| --- | --- |
| `index.html` | Main entry point for the walk |
| `src/scene/` | Geometry, street layout, architecture, props and vehicles |
| `src/render/` | WebGL renderer, shaders, dust and lightmap charts |
| `src/player/` | Navigation, reference viewpoints and sound |
| `assets/` | Texture atlases and baked lighting buffers |
| `tools/` | Offline packer and verification script |
| `tools/lighting/` | Scene exporter, lighting bakers and C++ tracer |
| `vendor/three/` | Vendored Three.js and its license |
| `making-of/` | Comparison page and its media |
| `references/` | Original project brief and five reference photos. The brief’s Day and Night folders live under `screenshots/`. |
| `screenshots/` | Day and Night captures of the five viewpoints |

`src/main.js` starts the renderer, navigation and audio.

## Source guide

- geometry.js and city.js define the mesh builder, local lane coordinates and scene assembly. The first three streets share an axis. At the far end of the shutters, the route turns right into the steps. The market floor is 1.92 m above the first lane.
- street.js, detail.js, architecture.js, props.js and vehicles.js construct the five scenes. Everything is generated in code. The three texture atlases were generated specifically for this scene.
- renderer.js, shaders.js and dust.js define the GPU passes. Float render targets and a 4096-pixel shadow texture are required. The internal HDR image is tone mapped to SDR.
- charts.js assigns large faces to a 1536 × 1536 atlas. export.mjs emits the triangle scene and chart coordinates for trace.cpp, which builds a bounding volume hierarchy, traces 48 paths per texel and filters within each face. The GPU blends this result with directional probes. The three local sun angles are an artistic choice to keep light visible through different openings. Keep them in sync in trace.cpp, bake.mjs and shaders.js.
- bake.mjs traces diffuse paths in a simplified voxel grid. The directional volume records the incoming light direction weighted by path luminance so normals affect diffuse shading in shadow. contacts.mjs records ambient occlusion on the ground. occlusion.mjs traces 48 directions around the fine geometry, including engine parts. Run it again after changes to vertex order or count. Two street reflection probes are captured at startup. Geometry and light positions are static. A change to the number of point lights also requires updating the array lengths and loop in shaders.js.
- main.js, walk.js, views.js and audio.js handle interaction, guided navigation, reference cameras and sound synthesis.

Three.js is included under the MIT license in [THREE-LICENSE.txt](vendor/three/THREE-LICENSE.txt).
