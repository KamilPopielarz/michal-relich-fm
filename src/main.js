import { ADRES_WYSYLKI, KOMUNIKAT_BEZ_WYSYLKI, payloadZapytania } from "./kontakt.js";
import "./theme.js";

const header = document.querySelector(".site-header");
const toggle = document.querySelector(".nav-toggle");
const navigation = document.querySelector("#navigation");
const form = document.querySelector("#contact-form");
const statusEl = document.querySelector("#form-status");
const toast = document.querySelector("#toast");
const submitButton = form?.querySelector('[type="submit"]');
const submitLabel = submitButton?.textContent.trim() ?? "";
let sending = false;
let toastTimer = 0;

function setMenu(open) {
  if (toggle.getAttribute("aria-expanded") === String(open)) return;
  toggle.setAttribute("aria-expanded", String(open));
  toggle.setAttribute("aria-label", open ? "Zamknij menu" : "Otwórz menu");
}

toggle.addEventListener("click", () => setMenu(toggle.getAttribute("aria-expanded") !== "true"));
document.addEventListener("click", (event) => {
  if (!toggle.contains(event.target)) setMenu(false);
  // Smooth only deliberate pointer navigation, not focus changes or keyboard input.
  if (event.detail > 0 && event.target.closest('a[href^="#"]')) {
    document.documentElement.classList.add("smooth-navigation");
    requestAnimationFrame(() => document.documentElement.classList.remove("smooth-navigation"));
  }
});
header.addEventListener("focusout", (event) => {
  if (!header.contains(event.relatedTarget)) setMenu(false);
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
    setMenu(false);
    toggle.focus();
  }
});
matchMedia("(width >= 76rem)").addEventListener("change", () => setMenu(false));

// Only animate elements coming into view; never hide content while waiting for JS.
if ("IntersectionObserver" in window && matchMedia("(prefers-reduced-motion: no-preference)").matches) {
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      if (!entry.target.matches(":target")) entry.target.classList.add("is-visible");
      observer.unobserve(entry.target);
    }
  });
  document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));
}

const services = [...document.querySelectorAll(".service")];
const navLinks = [...navigation.querySelectorAll("[data-nav]")];
const sections = [...document.querySelectorAll("main > section[id]")];
const training = document.getElementById("szkolenia");
let activeSection;

function openFromHash() {
  const id = location.hash.slice(1).replace(/^(tab|panel)-/, "");
  const service = services.find((item) => item.id === id);
  if (!service) return;
  service.open = true;
  if (location.hash !== `#${id}`) service.scrollIntoView({ block: "start" });
}

window.addEventListener("hashchange", openFromHash);
openFromHash();

for (const service of services) {
  // Update the URL on activation, before the native disclosure changes state.
  // A queued toggle event can arrive after the visitor has followed #kontakt.
  service.querySelector("summary").addEventListener("click", () => {
    const hash = `#${service.id}`;
    if (!service.open && location.hash !== hash) {
      history.replaceState(null, "", hash);
    } else if (service.open && location.hash === hash) {
      history.replaceState(null, "", "#uslugi");
    }
  });
  service.addEventListener("toggle", markCurrent);
}

function markCurrent() {
  const line = header.offsetHeight + 48;
  let current = sections.findLast((section) => section.getBoundingClientRect().top <= line);
  const bounds = training.getBoundingClientRect();
  if (training.open && bounds.top <= line && bounds.bottom > line) current = training;
  if (current === activeSection) return;
  activeSection = current;
  for (const link of navLinks) {
    if (link.hash === `#${current?.id}`) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  }
}

function markHeader() {
  header.classList.toggle("is-scrolled", window.scrollY > 8);
}

markCurrent();
markHeader();
window.addEventListener("scroll", () => {
  markCurrent();
  markHeader();
}, { passive: true });
window.addEventListener("resize", markCurrent);

const faqItems = [...document.querySelectorAll("#faq details")];
for (const item of faqItems) {
  item.addEventListener("toggle", () => {
    if (!item.open) return;
    for (const other of faqItems) {
      if (other !== item) other.open = false;
    }
  });
}

const regions = [...document.querySelectorAll(".voi[data-voi]")];
const mapTip = document.querySelector("#map-tip");
const mapTipName = mapTip?.querySelector(".map-tip__name");
const mapTipText = mapTip?.querySelector(".map-tip__text");
const mapStatus = document.querySelector("#map-status");
const mapFrame = document.querySelector("#poland-map");

function placeTip(region) {
  if (!mapTip || !mapFrame) return;
  const frame = mapFrame.getBoundingClientRect();
  const box = region.getBoundingClientRect();
  const tipBox = mapTip.getBoundingClientRect();
  let left = box.left + box.width / 2 - frame.left - tipBox.width / 2;
  let top = box.top - frame.top - tipBox.height - 10;
  if (top < 8) top = box.bottom - frame.top + 10;
  left = Math.max(8, Math.min(left, frame.width - tipBox.width - 8));
  mapTip.style.left = `${left}px`;
  mapTip.style.top = `${top}px`;
}

let activeRegion = null;

function showRegion(region) {
  activeRegion = region;
  regions.forEach((item) => item.classList.toggle("is-on", item === region));
  if (!mapTip || !mapTipName || !mapTipText) return;
  const name = region.dataset.voi;
  mapTipName.textContent = name.charAt(0).toUpperCase() + name.slice(1);
  mapTipText.textContent = region.classList.contains("voi--travel")
    ? "Wynagrodzenie jest wyższe ze względu na dojazd."
    : "Usługi są dostępne.";
  mapTip.hidden = false;
  if (mapStatus) mapStatus.textContent = `${mapTipName.textContent}. ${mapTipText.textContent}`;
  region.setAttribute("aria-describedby", "map-tip");
  placeTip(region);
}

function hideRegion(region) {
  if (region && activeRegion !== region) return;
  activeRegion = null;
  regions.forEach((item) => {
    item.classList.remove("is-on");
    item.removeAttribute("aria-describedby");
  });
  if (mapTip) mapTip.hidden = true;
  if (mapStatus) mapStatus.textContent = "";
}

regions.forEach((region) => {
  region.addEventListener("pointerenter", () => showRegion(region));
  region.addEventListener("pointerleave", () => hideRegion(region));
  region.addEventListener("focus", () => showRegion(region));
  region.addEventListener("blur", () => hideRegion(region));
  region.addEventListener("click", () => showRegion(region));
  region.addEventListener("keydown", (event) => {
    if (event.key === "Escape") hideRegion(region);
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      showRegion(region);
    }
  });
});

function topicButtons() {
  return [...document.querySelectorAll("#contact-form [data-topic]")];
}

function chooseTopic(topic) {
  const input = form?.querySelector('[name="topic"]');
  if (input) input.value = topic || "";
  for (const button of topicButtons()) {
    button.setAttribute("aria-pressed", String(Boolean(topic) && button.dataset.topic === topic));
  }
}

topicButtons().forEach((button) => {
  button.addEventListener("click", () => {
    const on = button.getAttribute("aria-pressed") === "true";
    chooseTopic(on ? "" : button.dataset.topic);
  });
});

document.querySelectorAll('.service a[data-topic]').forEach((link) => {
  link.addEventListener("click", () => chooseTopic(link.dataset.topic));
});

function showToast(message) {
  if (!toast) return;
  toast.hidden = false;
  toast.textContent = message;
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    toast.hidden = true;
  }, 2400);
}

async function copyValue(value) {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(value);
    return;
  }
  const area = document.createElement("textarea");
  area.value = value;
  area.setAttribute("readonly", "");
  area.style.position = "fixed";
  area.style.left = "-9999px";
  document.body.append(area);
  area.select();
  const copied = document.execCommand("copy");
  area.remove();
  if (!copied) throw new Error("copy failed");
}

document.querySelectorAll("[data-copy]").forEach((button) => {
  button.addEventListener("click", async () => {
    try {
      await copyValue(button.dataset.copy);
      showToast(button.dataset.copied || "Skopiowano.");
    } catch {
      showToast("Nie udało się skopiować. Zaznacz tekst i skopiuj go ręcznie.");
    }
  });
});

function fieldError(input) {
  return input.closest("label")?.querySelector(".field-error");
}

function clearField(input) {
  input.removeAttribute("aria-invalid");
  const error = fieldError(input);
  if (error) error.textContent = "";
}

function setField(input, message) {
  input.setAttribute("aria-invalid", "true");
  const error = fieldError(input);
  if (error) error.textContent = message;
}

function validateField(input) {
  const value = input.value.trim();
  if (input.required && !value) {
    setField(input, "To pole jest potrzebne.");
    return false;
  }
  if (input.type === "email" && value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
    setField(input, "Podaj adres e-mail, na który mogę odpisać.");
    return false;
  }
  if (input.type === "tel" && value) {
    const digits = value.replace(/\D/g, "");
    if (digits.length < 7 || digits.length > 15 || !/^[+\d\s()./-]+$/.test(value)) {
      setField(input, "Podaj numer telefonu albo zostaw to pole puste.");
      return false;
    }
  }
  clearField(input);
  return true;
}

function setSending(active) {
  sending = active;
  if (!form || !submitButton) return;
  form.setAttribute("aria-busy", String(active));
  submitButton.disabled = active;
  submitButton.textContent = active ? "Wysyłanie…" : submitLabel;
}

if (form && statusEl) {
  form.querySelectorAll("input, textarea").forEach((input) => {
    input.addEventListener("blur", () => {
      if (input.value.trim() || input.required) validateField(input);
    });
    input.addEventListener("input", () => {
      if (input.getAttribute("aria-invalid") === "true") validateField(input);
    });
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (sending) return;
    const data = new FormData(form);
    const fields = [...form.querySelectorAll("input, textarea")].filter((input) => input.name && input.type !== "hidden");
    const ok = fields.map((input) => validateField(input)).every(Boolean);
    const name = String(data.get("name") || "").trim();
    const email = String(data.get("email") || "").trim();
    const phone = String(data.get("phone") || "").trim();
    const topic = String(data.get("topic") || "").trim();
    const facility = String(data.get("facility") || "").trim();
    const message = String(data.get("message") || "").trim();

    if (!ok) {
      statusEl.className = "form-status is-err m-0 min-h-[1.4em] text-[0.92rem]";
      statusEl.textContent = "Popraw zaznaczone pola.";
      fields.find((input) => input.getAttribute("aria-invalid") === "true")?.focus();
      return;
    }

    const botcheck = String(data.get("botcheck") || "").trim();
    if (botcheck) {
      form.reset();
      chooseTopic("");
      statusEl.className = "form-status is-ok m-0 min-h-[1.4em] text-[0.92rem]";
      statusEl.textContent = "Dziękuję. Zapytanie dotarło — odezwę się osobiście.";
      return;
    }

    const body = payloadZapytania({ name, email, phone, topic, facility, message }, import.meta.env.WEB3FORMS_ACCESS_KEY);
    if (!body) {
      statusEl.className = "form-status is-err m-0 min-h-[1.4em] text-[0.92rem]";
      statusEl.textContent = KOMUNIKAT_BEZ_WYSYLKI;
      return;
    }

    statusEl.className = "form-status m-0 min-h-[1.4em] text-[0.92rem] text-teal";
    statusEl.textContent = "Wysyłanie…";
    setSending(true);

    try {
      const res = await fetch(ADRES_WYSYLKI, {
        method: "POST",
        headers: { Accept: "application/json", "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const payload = await res.json().catch(() => ({}));
      if (!res.ok || payload.success !== true) throw new Error("send failed");
      form.reset();
      chooseTopic("");
      statusEl.className = "form-status is-ok m-0 min-h-[1.4em] text-[0.92rem]";
      statusEl.textContent = "Dziękuję. Zapytanie dotarło — odezwę się osobiście.";
    } catch {
      statusEl.className = "form-status is-err m-0 min-h-[1.4em] text-[0.92rem]";
      statusEl.textContent = KOMUNIKAT_BEZ_WYSYLKI;
    } finally {
      setSending(false);
    }
  });
}
