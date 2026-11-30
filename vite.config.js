import path from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig, loadEnv } from "vite";
import tailwindcss from "@tailwindcss/vite";
import { handleContact } from "./worker/contact.js";
import { handleTesty } from "./worker/testy.js";
import { fileRepository } from "./worker/testy-file.js";

const root = path.dirname(fileURLToPath(import.meta.url));

function contactDev() {
  return {
    name: "contact-dev",
    configureServer(server) {
      server.middlewares.use("/api/kontakt", async (req, res) => {
        const chunks = [];
        for await (const chunk of req) chunks.push(chunk);
        const request = new Request("http://127.0.0.1/api/kontakt", {
          method: req.method,
          headers: { "content-type": req.headers["content-type"] || "" },
          body: req.method === "GET" || req.method === "HEAD" ? undefined : Buffer.concat(chunks),
        });
        const mock = process.env.CONTACT_DEV_MOCK;
        const response = await handleContact(
          request,
          { WEB3FORMS_ACCESS_KEY: process.env.WEB3FORMS_ACCESS_KEY || (mock ? "dev" : "") },
          mock
            ? async (_url, init) => {
                const sent = JSON.parse(init.body);
                const success = sent.email !== "fail@example.com";
                return new Response(JSON.stringify({ success }), {
                  status: 200,
                  headers: { "content-type": "application/json" },
                });
              }
            : fetch
        );
        res.statusCode = response.status;
        res.setHeader("content-type", "application/json; charset=utf-8");
        res.end(Buffer.from(await response.arrayBuffer()));
      });
    },
  };
}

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
    plugins: [tailwindcss(), contactDev(), testyDev(env)],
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
