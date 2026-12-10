// MapLibre loads its web worker from a URL next to its own module, which the
// bundler moves. Serve the worker from /public instead.
import { copyFileSync } from "node:fs";
copyFileSync("node_modules/maplibre-gl/dist/maplibre-gl-worker.mjs", "public/maplibre-gl-worker.mjs");
