# Gali · Day & Night

[Play the public walk](https://gali-the-witching-hour.olivesycamore64.chatgpt.site/) · [Making of Gali](https://gali-the-witching-hour.olivesycamore64.chatgpt.site/making-of/) · [Read the full prompt](reference-kit/Gali-Prompt.txt) · [Browse the reference kit](reference-kit/)

Explore five connected lanes in an old North Indian neighbourhood. Start in the dark passage, climb the shrine steps and emerge in the market. Press **T** anywhere to compare afternoon and midnight from the same spot.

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

## Build your own version with our prompt

We combined the original brief and the changes we made during testing into [one reusable prompt](reference-kit/Gali-Prompt.txt). You can paste the full prompt into a fresh Codex chat on its own. It includes the camera settings, lighting workflow and visual checks. No external examples or reference images are required. For a closer visual match, the [reference kit](reference-kit/) includes that prompt and 15 optional images. You can use it in a fresh Codex project without sharing the finished implementation.

1. On GitHub, choose **Code → Download ZIP** and extract it. Copy just the `reference-kit` folder into an empty project. If you already have a clone, copy the same folder from there.
2. Open the new project in Codex. Use a session that can write files, run shell commands and inspect browser screenshots. For the lighting workflow we used Node.js 22+, a C++17 compiler and a WebGL 2 browser.
3. Paste the following message into the new chat.

```text
Build a new version of Gali from scratch in this project. Read Gali-Prompt.txt
in the supplied reference kit and follow it as my project brief. If the kit
is attached as a ZIP, extract it first. Study the Photo, Day and Night views
for all five stops before you build. Keep the reference files intact.

Run the walk in a browser. Capture each viewpoint in both modes, compare it
with the matching references, fix visible differences and repeat. Deliver
the working offline walk, editable source and a comparison of the results.
```

**Using chat attachments instead?** Compress just the `reference-kit` folder, attach the ZIP and paste the same message. From a Git checkout you can create that ZIP with one command.

```sh
git archive --format=zip --output=Gali-Reference-Kit.zip HEAD:reference-kit
```

### Compare the five viewpoints

Use the photo for scale, framing and wear. Use the two browser captures to judge the lighting. The number keys in the walk match the rows below.

| Key | Location | Original | Afternoon | Midnight |
| --- | --- | --- | --- | --- |
| 1 | Dark passage | [Photo](reference-kit/Photos/01-Passage.png) | [Day](reference-kit/Day/01-Passage.png) | [Night](reference-kit/Night/01-Passage.png) |
| 2 | Hand pump | [Photo](reference-kit/Photos/02-Pump.png) | [Day](reference-kit/Day/02-Pump.png) | [Night](reference-kit/Night/02-Pump.png) |
| 3 | Shuttered shops | [Photo](reference-kit/Photos/03-Shutters.png) | [Day](reference-kit/Day/03-Shutters.png) | [Night](reference-kit/Night/03-Shutters.png) |
| 4 | Shrine steps | [Photo](reference-kit/Photos/04-Steps.png) | [Day](reference-kit/Day/04-Steps.png) | [Night](reference-kit/Night/04-Steps.png) |
| 5 | Market | [Photo](reference-kit/Photos/05-Market.png) | [Day](reference-kit/Day/05-Market.png) | [Night](reference-kit/Night/05-Market.png) |

### What to check on each pass

- **Layout first.** Line up the manhole, hand pump, front wheel, shrine and rickshaw before tuning materials. Try the low motorcycle view at about 0.98 m above the paving.
- **Lighting next.** Press **T** and compare both modes without moving. Check that the bike tyres touch the ground, water reflects the nearby lamps and the stairs remain readable at night. Press **G** to isolate the effect of bounced light.
- **Motion and sound last.** Stand still between the first two doors, then walk slowly past them. Watch for shimmering trim. Pause at night to hear the trailing footsteps, then switch to Day and check that the eerie sounds stop.

For your own neighbourhood, replace each numbered photo and revise the matching route paragraph. Update the Day and Night targets if the layout changes. Generated details will vary across runs. For the exact Gali experience, run the checked-in build below.

## Run this version

From the repository root, use Node.js 22 or newer. The baked lighting and Three.js are included.

```sh
node tools/verify.mjs
node tools/pack.mjs
```

Open `../Gali.html` in a WebGL 2 browser. The packer writes `Gali.html` and `Making of Gali.html` to the **parent directory**, replacing existing files with those names. Open the making-of page separately to compare the builds. Its **Enter the walk** link opens the walk. The walk has no link back to the comparison. During development, you can also serve the repository root over HTTP and open `index.html`.

Night reuses the daylight bake as a dim blue moonlight approximation. Five suspended lamps join the six original lights. A depth-aware mist pass adds halos and a moving ground layer.

## Walk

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

These commands compile the tracer and rebuild the six buffers in `assets/lighting/` after scene edits. The verification script checks buffer integrity, atlas sizes, obstacle and wall constraints, and guided walks from every camera at five simulation rates. The packer writes Gali.html to the parent directory.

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
| `reference-kit/` | Reusable prompt and reference images |

`src/main.js` starts the renderer, navigation and audio.

## Source guide

- geometry.js and city.js define the mesh builder, local lane coordinates and scene assembly. The first three streets share an axis. At the far end of the shutters, the route turns right into the steps. The market floor is 1.92 m above the first lane.
- street.js, detail.js, architecture.js, props.js and vehicles.js construct the five scenes. Everything is generated in code. The three texture atlases were generated specifically for this scene. The reference photos are used only for comparison.
- renderer.js, shaders.js and dust.js define the GPU passes. Float render targets and a 4096-pixel shadow texture are required. The internal HDR image is tone mapped to SDR.
- charts.js assigns large faces to a 1536 × 1536 atlas. export.mjs emits the triangle scene and chart coordinates for trace.cpp, which builds a bounding volume hierarchy, traces 48 paths per texel and filters within each face. The GPU blends this result with directional probes. The three local sun angles are an artistic choice to keep light visible through different openings. Keep them in sync in trace.cpp, bake.mjs and shaders.js.
- bake.mjs traces diffuse paths in a simplified voxel grid. The directional volume records the incoming light direction weighted by path luminance so normals affect diffuse shading in shadow. contacts.mjs records ambient occlusion on the ground. occlusion.mjs traces 48 directions around the fine geometry, including engine parts. Run it again after changes to vertex order or count. Two street reflection probes are captured at startup. Geometry and light positions are static. A change to the number of point lights also requires updating the array lengths and loop in shaders.js.
- main.js, walk.js, views.js and audio.js handle interaction, guided navigation, reference cameras and sound synthesis.

Three.js is included under the MIT license in [THREE-LICENSE.txt](vendor/three/THREE-LICENSE.txt).
