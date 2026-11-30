const LIMITS = {
  name: 120,
  email: 160,
  phone: 40,
  subject: 160,
  message: 4000,
};

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function json(data, status) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
    },
  });
}

function clip(value, max) {
  return String(value ?? "").trim().slice(0, max);
}

export function readContact(body) {
  const name = clip(body?.name, LIMITS.name);
  const email = clip(body?.email, LIMITS.email);
  const phone = clip(body?.phone, LIMITS.phone);
  const subject = clip(body?.subject, LIMITS.subject);
  const message = clip(body?.message, LIMITS.message);

  if (!name || !email || !message || !EMAIL.test(email)) return null;
  return { name, email, phone, subject, message };
}

export function contactText(fields) {
  return [
    `Imię i nazwisko: ${fields.name}`,
    `E-mail: ${fields.email}`,
    fields.phone ? `Telefon: ${fields.phone}` : null,
    fields.subject ? `Temat: ${fields.subject}` : null,
    "",
    fields.message,
  ]
    .filter((line) => line !== null)
    .join("\n");
}

export async function handleContact(request, env, fetchImpl = fetch) {
  if (request.method !== "POST") return json({ ok: false }, 405);

  const type = request.headers.get("content-type") || "";
  if (!type.includes("application/json")) return json({ ok: false }, 415);

  let body;
  try {
    const raw = await request.text();
    if (raw.length > 20000) return json({ ok: false }, 413);
    body = JSON.parse(raw);
  } catch {
    return json({ ok: false }, 400);
  }

  const fields = readContact(body);
  if (!fields) return json({ ok: false }, 400);

  const accessKey = env?.WEB3FORMS_ACCESS_KEY;
  if (!accessKey) return json({ ok: false }, 503);

  let upstream;
  try {
    upstream = await fetchImpl("https://api.web3forms.com/submit", {
      method: "POST",
      headers: { "content-type": "application/json", accept: "application/json" },
      body: JSON.stringify({
        access_key: accessKey,
        subject: fields.subject || `Zapytanie ze strony — ${fields.name}`,
        from_name: "Strona Michał Relich",
        name: fields.name,
        email: fields.email,
        replyto: fields.email,
        phone: fields.phone,
        message: contactText(fields),
      }),
    });
  } catch {
    return json({ ok: false }, 502);
  }

  let result = {};
  try {
    result = await upstream.json();
  } catch {
    result = {};
  }

  if (!upstream.ok || result.success !== true) return json({ ok: false }, 502);
  return json({ ok: true }, 200);
}
