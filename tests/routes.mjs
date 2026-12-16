// Route discovery for static exports. Canonical copy: design-language/templates/tests/routes.mjs.
//
//   import { exportedRoutes } from "./routes.mjs";
//   for (const route of exportedRoutes("../out")) test(route, ...)
//
// Every folder with an index.html (and every top-level *.html other than 404.html)
// becomes a route, so a new page is tested without editing the suite.
import fs from "node:fs";
import path from "node:path";

export function exportedRoutes(outDir, { skip = [/^\/_next\//, /^\/404\/?$/, /^\/_not-found\/?$/] } = {}) {
  const root = path.resolve(import.meta.dirname, outDir);
  if (!fs.existsSync(root)) throw new Error(`${root} does not exist: build the site first`);
  const routes = [];
  const walk = (dir) => {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      const p = path.join(dir, e.name);
      if (e.isDirectory()) walk(p);
      else if (e.name.endsWith(".html")) {
        const rel = path.relative(root, p).split(path.sep).join("/");
        const route = rel === "index.html" ? "/" : rel.endsWith("/index.html") ? `/${rel.slice(0, -"index.html".length)}` : `/${rel.replace(/\.html$/, "")}`;
        routes.push(route);
      }
    }
  };
  walk(root);
  return routes.filter((r) => !skip.some((re) => re.test(r))).sort();
}
