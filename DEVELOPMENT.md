# Workshop development

## Data flow

The generator allocates the species budget before it rounds the nearest wood. In `near-wood.mjs`, the LOD 0 surface pass adds at most 6,500 triangles or 25% of the base mesh, whichever is smaller. It can recover up to 1.5% of the scaffold by merging flat interior edges with a shared LOD 1 target. Each inserted corner interpolates the original target edge. Later levels keep their original buffers.

The individual canopy has a separate allowance of up to six additional triangles per spray for terminal shoots. Its complete LOD 0 mesh stays below or at 300,000 triangles. Run `node tests/near-wood.mjs` to check round sections and morph surfaces without the wood kernel. Run `npm run check:twigs` for the seated meshes and shoot attachments.

- `engine/generator/templates.mjs` defines the catalog. Add a species as a template with seven distinct positive seeds. Keep each species within its own LOD budgets. Recheck existing variants if the order of random draws changes.
- `engine/generator` contains the procedural model, GLB support and wind solver. `engine/editor` and `engine/renderer` draw the selected plant. The editor passes five meshes, the leaf atlas, bark and wind data to the scene through `engine/editor/output.js`.
- `runtime` holds the shared runtime, media, model data and wind clips. The short variable names in `scene.js` come from the bundled runtime. Both previews depend on this file.
- `build/start.mjs` integrates the renderer through `build/integrate.mjs`, `wind/index.mjs` and `forest/index.mjs`. Each insertion point must match exactly once. Preserve the shader markers when changing scene code.
- `forest/view.mjs` and `forest/view.css` implement the camera and interface. `build/visibility.js` connects [GPU visibility testing](engine/vegetation/README.md).
- `studio` manages the collection, local storage, previews and ZIP writer.

## Canopy generation

For stable broadleaf grids, both clustered modes derive the spray shape from the same deterministic shoots. Hybrid fits the incoming LOD 2 sprays to the last individual leaves at LOD 1, including custom counts and sizes. Leaf Clusters retains its full-size LOD 0 reference and its coarse LOD 2 reference. The generator samples alpha outlines in 26 directions and checks projected coverage in six views. The fitting buffers are temporary. Keep the unmodified source sheets in editable GLBs to avoid applying a fit twice. Shield leaves, palm fronds and legacy grids retain their own geometry.

`HYBRID_START` in `engine/botany/levels.mjs` defines the first cluster level. New Hybrid models record `clusterStart: 2`. Counts and sizes refer to leaves or leaflets through LOD 1 and to whole sprays or fronds from LOD 2 onward. The 1 → 2 morph draws both sets of foliage. The following levels use only the cluster mesh.

When opening an older editable Hybrid GLB or blueprint, the editor uses the species' default LOD 2 cluster count at 1×. It preserves all distance bands and the other four count and size settings. Previously packed collection assets still use their original index ranges until replaced with an edited model.

The editor passes an immutable local-space source mesh and its square atlas to `engine/renderer/canopy.js`. The browser module accepts `erzeuge(id, 0, {canopy: {mode: 'hybrid'}})`. Supported modes are `individual`, `hybrid` and `clusters`. Optional arrays are `counts`, `sizes` (1–5) and `bands` (five start/end pairs in metres). Each mode keeps its own bands. Editable GLBs and blueprints include the other modes’ distances in `canopy.lodByMode`. The scene consumes only the active `canopy.bands`. A gap between adjacent bands holds a level at full strength. Calls without a canopy option retain the legacy API. The WebGPU editor starts in Hybrid.

Source sprays use a half-width U range. Both the square cluster sheet and the enlarged botanical sheet have their own UV mapping. The renderer packs the canopy last so that the hybrid pass and split view reuse the same indices. The GLB contains the rendered meshes, settings and a compressed copy of the original sprays and source atlas for editing. A previously exported tree keeps its saved wood. Regenerate from its blueprint to rebuild old branches.

Run `npm run check:canopy` with Chrome for the full catalog. Run `node tests/branches.mjs --extended` for the larger structural sample. The UI test exercises an offline browser profile and saves screenshots only when invoked with `--screenshots`.

Use `npm run check:twigs` to check the packed twigs and leaf shoots on the 23 woody crown templates, including the startup Kapok. For a smaller sample, run `node tests/twig-geometry.mjs kapok kautschuk --jobs=4`. This builds actual meshes in memory, measures the retained cross sections in each level and samples the morph between them. The palm and shield-leaf templates use a separate petiole system.

The radius in `twig-curve.mjs` follows distance along the shoot. After attachment, each retained cross section turns with the local tangent. The same positions feed the wood surface and the leaf anchors. In the individual leaf mesh the primary shoot has a folded profile at LOD 1 to keep it visible from the side. The fine terminal shoots can still use flat tapers.

## Foliage transitions

The workshop measures the world-space gap to the nearest full-detail tree box. The default bands in metres are 0–7, 9–22, 24–39, 41–59 and 63–93. A 2 m hold separates the first four bands. A 4 m hold precedes the impostor. Each transition advances linearly over its interval in either direction. The editor, GLB and scene builder use the same pairs. Pinning wood or foliage is a local inspection tool.

Individual Leaves and Leaf Clusters each keep their own representation at all five mesh levels. Hybrid changes from individual leaves to clusters between levels 1 and 2. Every shoot, shield leaf or palm frond has a stable key. The start of its local fade falls within the first 64% of the interval. Its own smoothstep covers 36%. Sorted draw ranges remove finished shoots and skip upcoming clusters. The editor uses those ranges for mesh, colour and shadow rendering. Scene exports share that schedule and keep the forest's baked shadows.

The original source grids and atlas remain editable. Run `npm run check:hybrid` for the whole catalogue or `node tests/soft-canopy.mjs kapok riese acai cetico` for selected species. The test checks the default crowns and a sparse selection of individual leaves and incoming clusters.

For GPU measurements, compare the same camera cuts and wind times. Keep timestamp queries, image readback and wall-clock throughput in separate runs. Report the duration of the hybrid handoff separately.

## Canopy lighting

The editor and generator share the optical atlas and the winding of the botanical triangles. For sprays with stable shoot identities, `pigments.mjs` integrates the visible tissue of the retained blades. `leaf-light.mjs` projects shoot heights and tilts onto the three spray tiles. Eight horizon directions estimate local occlusion. The red channel carries the attenuated pigment and green and blue encode the bent slope. Alpha and the fourth tile stay intact. These are local estimates shared by shoots that reuse the same tile. No sun position is baked into the sheet.

The single-plant WebGPU renderer uses `solar.mjs` for the light-space offsets of both caster and receiver. Keep LOD 4 outside that buffer so that ray intersections and the last mesh agree. The editor regenerates this information on GLB import. Other engines that consume the GLB directly get the material and geometry, and supply their own dynamic shadows.

## File compatibility

The public blueprint uses English field names and values. The adapter in `engine/editor/blueprints.js` converts them at the editor boundary. Keep serialized keys, model IDs, wind joint signatures and component identifiers stable. Existing GLB files, collection backups and blueprints depend on them. Add a round-trip test when changing the schema.

Edit stock data under `runtime/Data`. Treat `dist` as disposable build output. The build can use hard links for test data.

## Verification

Run the setup, build and check commands in the README. With Chrome and a WebGPU adapter available, run `node tests/interface.cjs preview` to open the editor, apply a plant and visit both previews offline. The script writes screenshots under `tests`. Compare the normal and LOD views from matching positions, especially during sideways passes and steep approaches.

The editor applies collection changes when a preview opens. Use a fresh browser profile for regression work to avoid changing local assignments.
