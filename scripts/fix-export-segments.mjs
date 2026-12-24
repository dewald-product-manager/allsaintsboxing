// Works around a Next.js static-export bug on Windows: segment prefetch files such as
// "__next.store.$d$category.__PAGE__.txt" are written as nested folders
// ("__next.store/$d$category/__PAGE__.txt") because the path uses backslashes there.
// The client router asks for the flat name, so flatten them. Does nothing on macOS/Linux builds.
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(process.argv[2] ?? "out");
let moved = 0;

function filesIn(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    return e.isDirectory() ? filesIn(p) : [p];
  });
}

function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (!e.isDirectory()) continue;
    const p = path.join(dir, e.name);
    if (e.name.startsWith("__next.")) {
      for (const f of filesIn(p)) {
        const flat = e.name + "." + path.relative(p, f).split(path.sep).join(".");
        fs.renameSync(f, path.join(dir, flat));
        moved++;
      }
      fs.rmSync(p, { recursive: true, force: true });
    } else {
      walk(p);
    }
  }
}

walk(root);
if (moved) console.log(`fix-export-segments: flattened ${moved} prefetch files`);
