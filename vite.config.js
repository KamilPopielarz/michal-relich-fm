import { defineConfig } from "vite";
import tailwindcss from "@tailwindcss/vite";
import { handleContact } from "./worker/contact.js";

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

export default defineConfig({
  plugins: [tailwindcss(), contactDev()],
});
