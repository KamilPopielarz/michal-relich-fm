import path from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig, loadEnv } from "vite";
import tailwindcss from "@tailwindcss/vite";
import { handleTesty } from "./worker/testy.js";
import { fileRepository } from "./worker/testy-file.js";

const root = path.dirname(fileURLToPath(import.meta.url));

function testyDev(env) {
  const repo = fileRepository(path.join(root, ".data/testy.json"));
  return {
    name: "testy-dev",
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const url = req.url || "";
        if (url === "/testy") {
          res.statusCode = 302;
          res.setHeader("location", "/testy/");
          res.end();
          return;
        }
        if (!url.startsWith("/api/testy")) return next();
        const chunks = [];
        for await (const chunk of req) chunks.push(chunk);
        const headers = new Headers();
        for (const [key, value] of Object.entries(req.headers)) {
          if (Array.isArray(value)) value.forEach((item) => headers.append(key, item));
          else if (value != null) headers.append(key, value);
        }
        const request = new Request(`http://${req.headers.host || "127.0.0.1"}${url}`, {
          method: req.method,
          headers,
          body: req.method === "GET" || req.method === "HEAD" ? undefined : Buffer.concat(chunks),
        });
        const response = await handleTesty(request, { TESTY_PASSWORD: env.TESTY_PASSWORD || "" }, repo);
        res.statusCode = response.status;
        response.headers.forEach((value, key) => {
          if (key !== "set-cookie") res.setHeader(key, value);
        });
        const cookies = response.headers.getSetCookie?.() || [];
        for (const cookie of cookies) res.appendHeader("set-cookie", cookie);
        res.end(Buffer.from(await response.arrayBuffer()));
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, root, "");
  return {
    envPrefix: ["VITE_", "WEB3FORMS_"],
    plugins: [tailwindcss(), testyDev(env)],
    build: {
      rollupOptions: {
        input: {
          main: path.join(root, "index.html"),
          testy: path.join(root, "testy/index.html"),
        },
      },
    },
  };
});
