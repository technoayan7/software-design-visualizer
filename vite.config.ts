/// <reference types="vitest/config" />
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { gzipSync } from "node:zlib";
import { createServer, defineConfig, type Plugin, type Rolldown, type ViteDevServer } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

/** The site's address, without a slash at the end. Vercel provides it at build time; elsewhere, set SITE_URL. */
const vercelHost = process.env.VERCEL_PROJECT_PRODUCTION_URL;
const SITE = (process.env.SITE_URL ?? (vercelHost ? `https://${vercelHost}` : "")).replace(/\/$/, "");

type PageHtml = typeof import("./src/lib/pageHtml.ts");
const loadPageHtml = async (server: ViteDevServer) => (await server.ssrLoadModule("/src/lib/pageHtml.ts")) as PageHtml;

/**
 * The day each file last changed, from Git. Vercel only fetches the newest commits. In the oldest of those, every file looks new,
 * so it doesn't count: a file that didn't change since then has no day here, and not a wrong one.
 */
function lastChanges(root: string): Map<string, string> {
  const days = new Map<string, string>();
  const git = (...args: string[]) => execFileSync("git", args, { cwd: root, encoding: "utf8", maxBuffer: 1 << 28, stdio: ["ignore", "pipe", "ignore"] });
  try {
    const cutAt = join(root, git("rev-parse", "--git-path", "shallow").trim());
    const oldest = existsSync(cutAt) ? readFileSync(cutAt, "utf8") : "";
    for (const commit of git("log", "--format=@%H %cs", "--name-only", "--", "src/patterns", "src/courses/content").split("@").slice(1)) {
      const [first, ...files] = commit.split("\n").filter(Boolean);
      const [hash, day] = first.split(" ");
      if (!oldest.includes(hash)) for (const file of files) if (!days.has(file)) days.set(file, day);
    }
  } catch {
    // Built from a copy without Git: the sitemap works without days.
  }
  return days;
}

/** Every page needs the files of the app itself, and the list of all lessons is the way to the others. */
function coreFiles(bundle: Rolldown.OutputBundle): string[] {
  const core = new Set<string>();
  const add = (file: string) => {
    const chunk = bundle[file];
    if (core.has(file) || chunk?.type !== "chunk") return;
    core.add(file);
    chunk.imports.forEach(add);
    chunk.viteMetadata?.importedCss.forEach((css) => core.add(css));
  };
  for (const [file, chunk] of Object.entries(bundle)) if (chunk.type === "chunk" && (chunk.isEntry || chunk.facadeModuleId?.endsWith("/lessons/Lessons.tsx"))) add(file);
  return [...core];
}

/** What `src/offline/sw.js` needs: the list of all files, and a version that changes with any of them. */
function offlineFiles(outDir: string, bundle: Rolldown.OutputBundle, shell: string, worker: string): Record<string, string> {
  const own = ["/favicon.svg"];
  const files = [...own, ...Object.keys(bundle).filter((f) => f.startsWith("assets/")).toSorted().map((f) => `/${f}`)];
  const version = createHash("sha256").update(shell).update(files.join()).digest("hex").slice(0, 12);
  const size = files.reduce((sum, file) => {
    const bytes = readFileSync(join(outDir, file));
    return sum + (file.endsWith(".woff2") ? bytes : gzipSync(bytes)).length;
  }, 0);
  return {
    "offline.html": shell,
    "offline.json": JSON.stringify({ version, size, core: [...own, ...coreFiles(bundle).map((f) => `/${f}`)], files }),
    "sw.js": worker.replace("__VERSION__", version),
  };
}

/** Writes one HTML file per page, with the page's own text in it, because many crawlers don't run JavaScript. The app itself is the same in all of them. */
function staticPages(): Plugin {
  let root = "";
  let outDir = "";
  const write = (file: string, text: string) => {
    mkdirSync(dirname(join(outDir, file)), { recursive: true });
    writeFileSync(join(outDir, file), text);
  };
  return {
    name: "static-pages",
    configResolved(config) {
      root = config.root;
      outDir = resolve(root, config.build.outDir);
    },
    // The dev server has one index.html for every address.
    transformIndexHtml: async (html, { server, originalUrl }) =>
      server ? (await loadPageHtml(server)).pageHtml(html, (originalUrl ?? "/").split(/[?#]/)[0], SITE) : html,
    async writeBundle(_, bundle) {
      const template = readFileSync(join(outDir, "index.html"), "utf8");
      // The lessons are written for Vite, so Vite has to load them.
      const loader = await createServer({ root, configFile: false, logLevel: "error", server: { middlewareMode: true, hmr: false, ws: false }, appType: "custom" });
      try {
        const { PATHS_OF_PAGES, pageHtml, shellHtml, sourceOf } = await loadPageHtml(loader);
        for (const path of PATHS_OF_PAGES) write(join(path, "index.html"), await pageHtml(template, path, SITE));
        write("404.html", await pageHtml(template, "/404", SITE));
        const offline = offlineFiles(outDir, bundle, shellHtml(template), readFileSync(join(root, "src/offline/sw.js"), "utf8"));
        for (const [file, text] of Object.entries(offline)) write(file, text);
        if (SITE) {
          const days = lastChanges(root);
          const urls = PATHS_OF_PAGES.map((path) => {
            const day = days.get(sourceOf(path) ?? "");
            return `  <url><loc>${SITE}${path}</loc>${day ? `<lastmod>${day}</lastmod>` : ""}</url>`;
          });
          write("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join("\n")}\n</urlset>\n`);
        }
      } finally {
        await loader.close();
      }
      write("robots.txt", `User-agent: *\nAllow: /\n${SITE ? `Sitemap: ${SITE}/sitemap.xml\n` : ""}`);
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), staticPages()],
  define: { ON_VERCEL: JSON.stringify(!!process.env.VERCEL) },
  build: {
    rolldownOptions: {
      output: {
        // Long-lived vendor chunks cache across deploys; pattern snippets are already lazy per pattern.
        advancedChunks: {
          groups: [
            { name: "react", test: /node_modules[\\/](react|react-dom|scheduler)[\\/]/, priority: 3 },
            // Layout is needed by the landing page too, so it stays out of the React Flow chunk.
            { name: "dagre", test: /node_modules[\\/]@dagrejs/, priority: 2 },
            { name: "flow", test: /node_modules[\\/](@xyflow|d3-)/, priority: 2 },
            { name: "motion", test: /node_modules[\\/](framer-motion|motion-dom|motion-utils)[\\/]/, priority: 2 },
            { name: "icons", test: /node_modules[\\/]lucide-react[\\/]/, priority: 1 },
          ],
        },
      },
    },
  },
  test: {
    environment: "node",
    include: ["src/**/*.test.ts"],
  },
});
