import fs from "node:fs/promises";
import path from "node:path";
import { createRequire } from "node:module";

// Use the same scramjet build that chemicaljs bundles internally. Downloading
// the latest packages from npm can pick versions the client does not support.
const requireFromChemical = createRequire(import.meta.resolve("chemicaljs"));
const DIST = path.resolve("build");

function packageDist(specifier) {
  const entry = requireFromChemical.resolve(specifier);
  return path.dirname(entry);
}

const scramjetDir = packageDist("@mercuryworkshop/scramjet");
const controllerDir = packageDist("@mercuryworkshop/scramjet-controller");
const utilsDir = packageDist("@mercuryworkshop/scramjet-utils");

const files = {
  "scramjet/scramjet.js": path.join(scramjetDir, "scramjet.js"),
  "scramjet/scramjet.wasm": path.join(scramjetDir, "scramjet.wasm"),
  "scramjet/scramjet-utils.js": path.join(utilsDir, "scramjet-utils.js"),
  "controller/controller.api.js": path.join(controllerDir, "controller.api.js"),
  "controller/controller.sw.js": path.join(controllerDir, "controller.sw.js"),
  "controller/controller.inject.js": path.join(controllerDir, "controller.inject.js"),
};

for (const [out, src] of Object.entries(files)) {
  const target = path.join(DIST, out);
  await fs.mkdir(path.dirname(target), { recursive: true });
  await fs.access(src).catch(() => {
    throw new Error(`Missing ${src}. Check that chemicaljs and its scramjet dependencies are installed.`);
  });
  await fs.copyFile(src, target);
  console.log(`build-static: ${out} <- ${path.relative(process.cwd(), src)}`);
}

const swCode = `importScripts("./controller/controller.sw.js");

addEventListener("fetch", (e) => {
  if ($scramjetController.shouldRoute(e)) {
    e.respondWith($scramjetController.route(e));
  }
});
`;
await fs.writeFile(path.join(DIST, "sw.js"), swCode, "utf-8");
console.log("build-static: sw.js written");
