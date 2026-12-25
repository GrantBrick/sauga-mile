# Sauga Mile: Beat the Architect

A midnight 3D browser street-racing game down a real 1-mile stretch of Burnhamthorpe Rd in Mississauga, Ontario, Canada. Built with Three.js, procedural ink shaders, synthesized audio, and an in-engine 30-second promo trailer, bundled into a single 1.4 MB HTML file.

**Play live:** https://komkov.ca/sauga-mile/

## Quick Start

```bash
npm install
npm run build
npx serve dist
```

`npm run build` outputs `dist/index.html` (~1.4 MB, includes fonts, shaders, procedural textures, and the in-engine trailer) and `dist/sound.json` (baked engine RPM loops + synthwave track).

## Project Structure

The codebase is split so you can keep the engine and swap out the street blocks for your own city:

### Core Engine & Rendering (reusable)
- `src/look.js` - Main entry point, camera choreography (live 3D menu, car rollouts, grid orbit, chase cam, finish pan), input, and game loop.
- `src/ink.js` - Custom hand-inked / cel-shaded WebGL2 shaders, `CarShadow`, and post-processing (`Out` outlines, bloom, speed lines, paper grain).
- `src/gfx.js` - Geometry builder (`B`), procedural `canvas()` / `tex()` helpers, mobile texture downscaling (`flush()`), and render target setup.
- `src/tight.js` - Static geometry deduplication, quantization, spatial slicing along the road, and GPU upload / CPU buffer cleanup.
- `src/road.js`, `src/sign.js` - Asphalt decal menu, floating title marquee, countdown digits, and finish board.

### Cars, Gameplay & Audio (reusable)
- `src/rig.js`, `src/volt.js`, `src/moose.js`, `src/slider.js` - Player car rig, live paint/stripe repainting, and the 3 playable cars.
- `src/sim.js`, `src/race.js`, `src/boon.js` - Driving physics, traffic spawning, cross-street events, and power-ups.
- `src/traffic.js` - Oncoming traffic and city service vehicles (transit bus, fire truck, garbage truck, school bus, police, vans).
- `src/sound.js`, `src/engines.js`, `src/tune.js` - Web Audio engine playback and baked RPM loops + synthwave score.
- `tools/music.js` - Procedural synthwave track generator.

### Street Blocks (replace these for your own city)
- `src/confed.js` - Street orchestrator, road/asphalt, sky dome, and block assembly.
- `src/city.js`, `src/osm.json`, `src/town.js` - Background skyline and OpenStreetMap building footprints.
- `src/stop.js`, `src/stops.js`, `src/arts.js`, `src/square.js`, `src/kariya.js`, `src/duke.js`, `src/corner.js`, `src/north.js`, `src/absolute.js`, `src/finale.js` - Individual blocks along the mile, from start intersection to finish bridge.
- `src/trees.js`, `src/people.js`, `src/life.js`, `src/local.js`, `src/sky.js`, `src/architect.js`, `src/paint.js` - Trees with LOD, pedestrians, local characters, sky events, and rival posters.

### In-Engine Trailer
- `src/comic.js` - 30-second in-engine promo cutscene ("Who is Architect") running directly on the game map.
- `tools/clip.js` - Helper to capture/export the trailer from the browser.

## How to Build Your Own City's Mile (Workflow)

This game and its 30-second trailer were built in 2 Claude Code sessions (Opus 5.6) and audited for mobile memory with Antigravity and Codex. If you want to fork this repo and build a 1-mile race on your own city's main street:

1. **Pick 1 straight mile of a central street and build the first intersection as a live 3D menu.**
   A straight line splits cleanly into block files, and night lighting hides simple geometry. Start with one intersection and 3 cars, with the camera flying inside the 3D scene (pick a car -> car rolls forward -> camera sweeps to the nose for painting -> orbits over the roof to the starting grid). Lock in the shader/style using real video and screenshot references before building the rest of the map.
2. **Build block by block using OSM footprints and real street photos.**
   Drop in OpenStreetMap building outlines (`src/osm.json`) and walk the mile block by block with street photos (~90 photos were used here). Fast city recognition comes from street furniture and city services as much as hero buildings: local transit buses, fire trucks, garbage trucks, exact road markings, bike lanes, bus stops, footpaths, street signs, and stylized versions of real plaza cafes/banks in their actual spots.
3. **Layer gameplay on top of the finished street.**
   Hook your new street blocks into `src/confed.js`, set your start/finish coordinates, and reuse the existing 3-car physics, traffic, cross-street events, power-ups, and rival target time (`29.00s`).
4. **Customize engine audio.**
   Engine loops in `src/engines.js` were recorded from a locally compiled physical cylinder-pressure simulator ([Meenic/firing-order](https://github.com/Meenic/firing-order)) plus a custom EV whine, baked straight into `sound.json`.
5. **Direct a 30-second trailer in a second session on the same map.**
   Adapt `src/comic.js` camera keyframes to your street's landmarks. No Blender or After Effects required; the same Three.js scene produces both the in-game cutscene and MP4s for posting.
6. **Profile mobile memory in a fresh session before shipping.**
   Long creative sessions cause tunnel vision. Before deploying, run a real V8 heap snapshot and WebGL2 texture/buffer profile on a mobile viewport (390x844 @ dpr=2), test car repainting and screen rotation/resize, and verify on a real phone.

## Credits

- **3D Engine:** [Three.js](https://threejs.org/)
- **Engine Sound Simulation:** Engine loops computed with [firing-order](https://github.com/Meenic/firing-order) (MIT License, (c) 2026 Meenic)
- **Map Data:** Building contours derived from [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors

## Support

If you enjoyed the game or used this repo to build your own city's mile, you can support the project [here](https://buy.stripe.com/fZucN696b6Ms5PU1J22ZO00).

## License

MIT
