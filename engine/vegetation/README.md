# WebGPU vegetation

Run `npm run all` inside the engine directory after installing dependencies. For the complete offline application, use the repository build and open `dist/Workshop.html`.

- `Culling.mjs` integrates with an existing WebGPU device, its depth buffer and its render passes. It needs no UI, textures, forest data or third-party library.
- `Vegetation.mjs` adds tree import, wind, materials, level selection and the scene renderer. It includes the culling exports. Supply GLB models or a forest scene.
- `ForestRenderer.mjs` adds model generation and export.

Serve the ES modules from localhost or HTTPS.

## Load a single model

```js
import {ladeGLB} from './Vegetation.mjs'
const canvas = document.querySelector('canvas')
canvas.width = 1280
canvas.height = 720
const response = await fetch('./kapok.glb')
if (!response.ok) throw Error(response.statusText)
const view = await ladeGLB(canvas, await response.arrayBuffer())
const camera = {x: 0, y: 6, z: 24, yaw: 0, pitch: 0, fov: 50}
let id
function frame(ms) {
  view.draw(camera, ms / 1000)
  id = requestAnimationFrame(frame)
}
id = requestAnimationFrame(frame)
// When closing the view
function close() { cancelAnimationFrame(id); view.dispose() }
```

Use a Workshop GLB with blueprint and atlas data. Y is up. At zero yaw and pitch, the camera faces −Z. Yaw and pitch are in radians. Vertical field of view is in degrees. Call `view.resize(width, height)` when the canvas size changes. For a full scene, `renderer(canvas, host)` creates its own device. The host supplies terrain, materials and the population.

## Integrate culling into a renderer

Draw opaque geometry first, including alpha-tested surfaces. Use `depthStoreOp: 'store'` with this frame’s camera and resolution. Call `encode` between passes. In the color pass, load the same depth with `depthLoadOp: 'load'` and reuse the projection. The module binds the instance buffer to the specified vertex slot.

```js
import {createVegetation, stride} from './Culling.mjs'

const source = device.createBuffer({
  size: capacity * stride,
  usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST
})
const visible = await createVegetation(device, {source, capacity, draws: 256})
visible.view('main', depthTexture) // repeat after replacing the depth texture

function render(instances, camera, mesh) {
  const count = instances.length / 12
  if (!count) return
  device.queue.writeBuffer(source, 0, instances)
  visible.begin()
  const trees = visible.add({
    start: 0, count, vertices: mesh.indexCount, first: 0,
    bottom: mesh.minY, top: mesh.maxY,
    radius: mesh.horizontalRadius, margin: mesh.maximumMotion
  })
  visible.upload()
  const enc = device.createCommandEncoder()
  drawOccluders(enc, camera)  // complete the depth pass here
  visible.encode(enc, 'main', {
    matrix: camera.viewProjection, eye: camera.worldPosition,
    near: camera.near, far: camera.far,
    fx: Math.abs(camera.projection[0]), fy: Math.abs(camera.projection[5])
  })
  const pass = beginColorPassWithLoadedDepth(enc)
  bindTreeMaterialAndMesh(pass, mesh)  // slot 0 and index buffer
  visible.draw(pass, 1, trees, true)
  pass.end()
  device.queue.submit([enc.finish()])
}
```

Supply the three functions that draw occluders, start the color pass and bind the pipeline. See `checks/vegetation-test.mjs` for a test covering a depth pass, a small opening and both indirect draw paths. The optional indirect first-instance feature is unnecessary.

## Buffer and projection requirements

- Each instance occupies 48 bytes. The first four floats are X, Y, Z and positive uniform scale. The next four hold rotation cosine and sine, tint and terrain reference. Use −999 for a fixed base. The last four pass through for blending. Bind three vec4 attributes at byte offsets 0, 16 and 32 with an instance stride of 48.
- Use `radius` for horizontal extent, `bottom` and `top` for vertical bounds, and `margin` for all motion in local meters, including wind, canopy motion and blending. Small bounds can hide visible surfaces. Draw uncertain models directly. Leave `depthRadius` at zero except for depth-corrected impostors.
- In indexed mode, `vertices` counts indices and `first` is the first index. Otherwise they count vertices. Use triangle lists. Groups above 4,096 instances split automatically. Allow enough `draws` for every subgroup. The output capacity defaults to the input capacity and must hold all instances before filtering.
- Pass a column-major projection times view matrix including subpixel jitter. Use finite perspective with depth from 0 to 1, near values smaller, and clear to 1. Supply a single-sample depth texture with TEXTURE_BINDING. Reversed depth, orthographic projection and MSAA need adaptations. The optional `rect` holds x, y, width and height in pixels. Set `depth: false` for frustum testing only.
- Name every camera and depth pass separately. Supply one camera per name per submission. Finish encoding and drawing one view before starting the next. The views share scratch buffers. Register groups using `begin`, `add` and `upload` before the first pass. Wait until after queue submission to write the next frame.
- For diagnostics, call `await visible.counts()` after submission. It can return null during another read or when no groups exist. Use `snapshot(enc)` before changing views to retain the first statistics as reflection data. The `bytes` property counts GPU buffers owned by this module. The caller retains the device, source buffer and depth texture after disposal.

## Rainforest behavior

The CPU chooses detail levels and makes a coarse selection. Up to 38 m above the water, an initial batch of meshes provides depth. The GPU tests the remaining lowest-detail meshes followed by impostors. A depth pyramid stores the greatest depth over 8, 32 and 128 pixel squares. Filtering preserves draw order. Above that height the additional tree test stops.

Understory culling runs at all altitudes on 8 × 8 tiles, adding 2 × 2 tests for small plants near occlusion boundaries. Water reflections use their own depth and viewport. Visibility uses the current frame. The CPU never waits for a list of visible objects. Shadows use separate passes.

For diagnostics, `g.filter({ohneVegetation:true})` retains the earlier understory test and skips the additional tree check. Restore normal behavior with `g.filter({})`. Disabling all occlusion tests affects more stages.

Run `npm run culling-test` in the engine directory. The test uses Chrome by default. Set KRONEN_BROWSER to msedge to use Edge.
