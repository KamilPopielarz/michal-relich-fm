import assert from "node:assert/strict";
import test from "node:test";
import { handleContact } from "./contact.js";

function post(body, headers = { "content-type": "application/json" }) {
  return new Request("https://relich.example/api/kontakt", {
    method: "POST",
    headers,
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
}

const valid = {
  name: "Anna Nowak",
  email: "anna@pracownia.pl",
  phone: "+48 500 000 000",
  subject: "Testy RTG",
  message: "Proszę o termin w przyszłym tygodniu.",
};

test("rejects a missing access key without calling the provider", async () => {
  let called = false;
  const response = await handleContact(post(valid), {}, async () => {
    called = true;
    return new Response("{}");
  });
  assert.equal(response.status, 503);
  assert.equal(called, false);
});

test("sends the message to Web3Forms and hides the key from the response", async () => {
  let sent;
  const response = await handleContact(post(valid), { WEB3FORMS_ACCESS_KEY: "secret-key" }, async (_url, init) => {
    sent = JSON.parse(init.body);
    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: { "content-type": "application/json" },
    });
  });
  assert.equal(response.status, 200);
  const body = await response.json();
  assert.deepEqual(body, { ok: true });
  assert.equal(sent.access_key, "secret-key");
  assert.equal(sent.email, valid.email);
  assert.equal(sent.replyto, valid.email);
  assert.match(sent.message, /Anna Nowak/);
  assert.match(sent.message, /Proszę o termin/);
  assert.equal(JSON.stringify(body).includes("secret-key"), false);
});

test("returns an error when the provider declines the message", async () => {
  const response = await handleContact(post(valid), { WEB3FORMS_ACCESS_KEY: "secret-key" }, async () => {
    return new Response(JSON.stringify({ success: false, message: "bad key" }), { status: 200 });
  });
  assert.equal(response.status, 502);
  const body = await response.json();
  assert.equal(body.ok, false);
  assert.equal(JSON.stringify(body).includes("bad key"), false);
});

test("rejects an incomplete form before sending", async () => {
  let called = false;
  const response = await handleContact(
    post({ ...valid, email: "nie-email" }),
    { WEB3FORMS_ACCESS_KEY: "secret-key" },
    async () => {
      called = true;
      return new Response("{}");
    }
  );
  assert.equal(response.status, 400);
  assert.equal(called, false);
});
