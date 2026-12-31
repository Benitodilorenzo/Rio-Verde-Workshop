# Workshop development

## Data flow

- `engine/generator/templates.mjs` defines the catalog. Add a species as a template with seven distinct positive seeds. Keep each species within its own LOD budgets. Recheck existing variants if the order of random draws changes.
- `engine/generator` contains the procedural model, GLB support and wind solver. `engine/editor` and `engine/renderer` draw the selected plant. The editor passes five meshes, the leaf atlas, bark and wind data to the scene through `engine/editor/output.js`.
- `runtime` holds the shared runtime, media, model data and wind clips. The short variable names in `scene.js` come from the bundled runtime. Both previews depend on this file.
- `build/start.mjs` integrates the renderer through `build/integrate.mjs`, `wind/index.mjs` and `forest/index.mjs`. Each insertion point must match exactly once. Preserve the shader markers when changing scene code.
- `forest/view.mjs` and `forest/view.css` implement the camera and interface. `build/visibility.js` connects [GPU visibility testing](engine/vegetation/README.md).
- `studio` manages the collection, local storage, previews and ZIP writer.

## File compatibility

The public blueprint uses English field names and values. The adapter in `engine/editor/blueprints.js` converts them at the editor boundary. Keep serialized keys, model IDs, wind joint signatures and component identifiers stable. Existing GLB files, collection backups and blueprints depend on them. Add a round-trip test when changing the schema.

Edit stock data under `runtime/Data`. Treat `dist` as disposable build output. The build can use hard links for test data.

## Verification

Run the setup, build and check commands in the README. With Chrome and a WebGPU adapter available, run `node tests/interface.cjs preview` to open the editor, apply a plant and visit both previews offline. The script writes screenshots under `tests`. Compare the normal and LOD views from matching positions, especially during sideways passes and steep approaches.

The editor applies collection changes when a preview opens. Use a fresh browser profile for regression work to avoid changing local assignments.
