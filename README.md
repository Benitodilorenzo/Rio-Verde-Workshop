# Río Verde Workshop

[**Play the live tech demo · Flight of the Macaw ↗**](https://rio-verde-ara.equallyric132.chatgpt.site/)

Fly a scarlet macaw through the rainforest in your browser. Follow the river in a race or choose free flight to explore the canopy. The demo runs separately from the editor, so you can try the forest without downloading the workshop.

## What you can build

Design tropical trees and understory plants, record wind motion and see how a variant looks among the 32 models in a rainforest scene. The workshop contains 62 templates, including 57 species and five design studies.

![Kapok in the editor with Hybrid foliage selected and the live triangle count visible](docs/Workshop.png)

Choose **Individual Leaves**, **Hybrid** or **Leaf Clusters**. Each mode keeps its own distances, hold intervals and transition lengths. Hybrid changes from individual leaves to clusters between LOD 1 and LOD 2, one shoot at a time. The counter in the viewport shows the current plant draw, including both active parts of a transition. It excludes the ground and extra passes for shadows or wireframe overlays.

## Open the workshop

1. Extract the entire **Rio-Verde-Workshop.zip** package. If you have the source code, follow the build instructions below.
2. Open **Workshop.html** in Chrome or Edge with WebGPU enabled. Keep the **Data** and **Modules** folders alongside it.
3. Choose a plant and click **Next variant**. In **Collection**, check which model it replaces and choose **Apply**.
4. Open **Forest** to inspect your design in context. Press **N** to cycle through wind modes or **G** to see the wireframe.

The portable build runs offline. On the first visit the GPU generates the distant views. The [user guide](START.txt) covers wind recordings, saved collections and exports.

## Build from source

Use Node.js 22 and npm. From the repository root run

```sh
npm run setup
npm run build
npm run check
```

Open **dist/Workshop.html**. The checks cover the portable package, root materials, triangle budgets, palm ground contact, English controls and blueprint round trips. The [developer guide](DEVELOPMENT.md) explains how to exercise the previews in Chrome.

Use **Export** to download the forest or game separately, or package both in one ZIP with shared assets.

## Third-party components

The portable package includes the [library notices](engine/scene/engine/licenses) in **LICENSES.txt**. The [material library](engine/scene/games/anderswelt/adapters/materials/library.ts) lists additional asset sources.
