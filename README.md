# Gali · Day & Night

[Play the public walk](https://gali-the-witching-hour.olivesycamore64.chatgpt.site/)

To run a fresh checkout, use Node.js 22 or later and run `node pack.mjs` in the repository root. The baked assets are included. Open `../Gali.html` in a WebGL 2 browser.

The night edition reuses the static daylight bake as a dim blue moonlight approximation. Five suspended lamps join the six original practicals. A depth-aware mist pass adds halos and a moving ground layer. Use the in-game switch to select daylight.

Open the standalone **Gali.html** in a WebGL 2 browser. It contains local copies of all required assets, the baked lighting, and Three.js 0.180.0. The source edition in this directory uses ES modules. Serve this directory with a static HTTP server to run index.html while editing.

## Walk

Select Day or Night in the top right or press T. Both modes share the same camera and walk. Day restores the afternoon market sounds. Night starts by default.

- Press Space to start or pause the guided route. Use 1 through 5 for the five reference viewpoints. A complete guided walk takes about 73 seconds at normal simulation speed.
- Move with W A S D, or the up and down arrows. Drag to look around. The left and right arrows turn. E looks up and C looks down. Hold left Shift to walk faster.
- On touchscreens, drag the left side to move and the right side to look.
- Walking enables synthesized stereo whispers, distant wails, wind and footsteps. Stop to hear two more steps behind you. G compares the baked diffuse lighting against a basic sky fill and holds exposure while disabled. M toggles sound, F toggles full screen, H shows controls. Move the pointer to bring back the controls.

## Build

Use Node.js 22 or newer from this directory. Rebuilding the surface lightmap also requires a C++17 compiler. No npm installation is needed.

```sh
clang++ -std=c++17 -O3 -ffast-math -pthread trace.cpp -o /tmp/gali-trace
node export.mjs | /tmp/gali-trace 48
node bake.mjs 640
node contacts.mjs
node occlusion.mjs
node verify.mjs
node pack.mjs
```

The first five commands rebuild surface.bin, irradiance.bin, direction.bin, pavement.bin, contacts.bin and occlusion.bin after scene edits. The verification script checks buffer integrity, atlas sizes, obstacle and wall constraints, and guided walks from every camera at five simulation rates. The packer writes Gali.html to the parent directory.

## Source guide

- geometry.js and city.js define the mesh builder, local lane coordinates and scene assembly. The first three streets share an axis. At the far end of the shutters, the route turns right into the steps. The market floor is 1.92 m above the first lane.
- street.js, detail.js, architecture.js, props.js and vehicles.js construct the five scenes. Everything is generated in code. The three texture atlases were generated specifically for this scene. The reference photos are used only for comparison.
- renderer.js, shaders.js and dust.js define the GPU passes. Float render targets and a 4096-pixel shadow texture are required. The internal HDR image is tone mapped to SDR.
- charts.js assigns large faces to a 1536 × 1536 atlas. export.mjs emits the triangle scene and chart coordinates for trace.cpp, which builds a bounding volume hierarchy, traces 48 paths per texel and filters within each face. The GPU blends this result with directional probes. The three local sun angles are an artistic choice to keep light visible through different openings. Keep them in sync in trace.cpp, bake.mjs and shaders.js.
- bake.mjs traces diffuse paths in a simplified voxel grid. The directional volume records the incoming light direction weighted by path luminance so normals affect diffuse shading in shadow. contacts.mjs records ambient occlusion on the ground. occlusion.mjs traces 48 directions around the fine geometry, including engine parts. Run it again after changes to vertex order or count. Two street reflection probes are captured at startup. Geometry and light positions are static. A change to the number of point lights also requires updating the array lengths and loop in shaders.js.
- main.js, walk.js, views.js and audio.js handle interaction, guided navigation, reference cameras and sound synthesis.

Three.js is included under the MIT license in THREE-LICENSE.txt.
