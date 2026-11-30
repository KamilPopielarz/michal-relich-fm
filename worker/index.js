import { handleContact } from "./contact.js";
import { handleTesty } from "./testy.js";
import { d1Repository } from "./testy-store.js";

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === "/api/kontakt") return handleContact(request, env);
    if (url.pathname.startsWith("/api/testy")) {
      const repo = env.TESTY_DB ? d1Repository(env.TESTY_DB) : null;
      return handleTesty(request, env, repo);
    }
    if ((url.pathname === "/testy" || url.pathname === "/testy/") && request.method !== "POST") {
      const assetUrl = new URL(request.url);
      assetUrl.pathname = "/testy/index.html";
      return env.ASSETS.fetch(new Request(assetUrl, request));
    }
    return env.ASSETS.fetch(request);
  },
};
