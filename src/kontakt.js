const LIMITS = {
  name: 120,
  email: 160,
  phone: 40,
  topic: 120,
  facility: 160,
  subject: 160,
  message: 4000,
};

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const KOMUNIKAT_BEZ_WYSYLKI =
  "Nie udało się wysłać. Zadzwoń: +48 571 237 970 albo napisz na biuro.relich@gmail.com.";

export const ADRES_WYSYLKI = "https://api.web3forms.com/submit";

function clip(value, max) {
  return String(value ?? "").trim().slice(0, max);
}

function opisZapytania(fields) {
  return [fields.topic, fields.facility || fields.subject].filter(Boolean).join(" — ");
}

export function tematMaila(fields) {
  const kto = fields.name;
  const opis = opisZapytania(fields);
  if (opis) return `Zapytanie ze strony — ${kto} — ${opis}`;
  return `Zapytanie ze strony — ${kto}`;
}

function tresc(fields) {
  const placowka = fields.facility || fields.subject;
  return [
    `Imię i nazwisko: ${fields.name}`,
    `E-mail: ${fields.email}`,
    fields.phone ? `Telefon: ${fields.phone}` : null,
    fields.topic ? `Rodzaj usługi: ${fields.topic}` : null,
    placowka ? `Placówka: ${placowka}` : null,
    "",
    fields.message,
  ]
    .filter((line) => line !== null)
    .join("\n");
}

export function payloadZapytania(fields, accessKey) {
  const key = String(accessKey ?? "").trim();
  if (!key) return null;
  const name = clip(fields?.name, LIMITS.name);
  const email = clip(fields?.email, LIMITS.email);
  const phone = clip(fields?.phone, LIMITS.phone);
  const topic = clip(fields?.topic, LIMITS.topic);
  const facility = clip(fields?.facility, LIMITS.facility);
  const subject = clip(fields?.subject, LIMITS.subject);
  const message = clip(fields?.message, LIMITS.message);
  if (!name || !email || !message || !EMAIL.test(email)) return null;
  const czyste = { name, email, phone, topic, facility, subject, message };
  return {
    access_key: key,
    subject: tematMaila(czyste),
    from_name: name,
    name,
    email,
    replyto: email,
    phone,
    message: tresc(czyste),
    botcheck: "",
  };
}
