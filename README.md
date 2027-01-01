# DHARAN: Foothills
`npm install && npm run dev`. Optional real roads: `npm run osm` (writes public/data/roads.geojson; delete it to return to the built-in layout).

## Architecture
- World, physics and path data are plain numbers in metres, so they port to Godot or Unity. Three.js only renders.
- Pipeline: GeoJSON or built-in points -> local projection (1:4) -> Catmull-Rom samples -> spatial hash -> flattened terrain chunks, road ribbons, instanced buildings and props.
- Elevation is procedural and stylised, not surveyed. Landmarks are placed for gameplay, and are tuned to the built-in layout.

## Launch and optimisation checklist
- [ ] `npm run typecheck`, `npm run build`; deploy `dist/` to Vercel or Netlify, or zip its contents for itch.io (HTML5).
- [ ] Keep 60 FPS: check draw calls with T; split instances per chunk so off-screen ones are culled.
- [ ] Add LODs (THREE.LOD) for chunks and landmarks.
- [ ] Ship model textures as KTX2/Basis, meshes with Meshopt.
- [ ] Credit "© OpenStreetMap contributors" if OSM data ships.
- [ ] Test Chrome, Firefox, Safari and a mid-range laptop GPU.
