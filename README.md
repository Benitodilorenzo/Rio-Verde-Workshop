# Río Verde Workshop

[**Play the live tech demo · Flight of the Macaw ↗**](https://rio-verde-ara.equallyric132.chatgpt.site/)

Fly a scarlet macaw through the rainforest in your browser. Follow the river in a race or choose free flight to explore the canopy. The demo runs separately from the editor, so you can try the forest without downloading the workshop.

## What you can build

Design tropical trees and understory plants, record wind motion and see how a variant looks among the 32 models in a rainforest scene. The workshop contains 62 templates, including 57 species and five design studies.

![Kapok in the plant editor, with lighting controls and component settings](docs/Workshop.png)

## Open the workshop

1. Extract the entire **Rio-Verde-Workshop.zip** package. If you have the source code, follow the build instructions below.
2. Open **Workshop.html** in Chrome or Edge with WebGPU enabled. Keep the **Data** and **Modules** folders alongside it.
3. Choose a plant and click **Next variant**. In **Collection**, check which model it replaces and choose **Apply**.
4. Open **Forest Lab** to inspect the result. Press **N** to cycle through wind modes, **G** for wireframe and **L** for detail levels.

The portable build runs offline. On the first visit the GPU generates the distant views. The [user guide](START.txt) covers wind recordings, saved collections and exports.

## Build from source

Use Node.js 22 and npm. From the repository root run

```sh
npm run setup
npm run build
npm run check
```

Open **dist/Workshop.html**. The checks cover the portable package, root materials, triangle budgets, palm ground contact, English controls and blueprint round trips. The [developer guide](DEVELOPMENT.md) explains how to exercise the previews in Chrome.

The standard build produces the workshop. Its toolbar can export Forest Lab and the game separately or as a single ZIP with shared assets.

## Third-party components

The portable package includes the [library notices](engine/scene/engine/licenses) in **LICENSES.txt**. The [material library](engine/scene/games/anderswelt/adapters/materials/library.ts) lists additional asset sources.
