const header = document.querySelector(".site-header");
const toggle = document.querySelector(".nav-toggle");
const mobileNav = document.querySelector("#mobile-nav");
const form = document.querySelector("#contact-form");
const statusEl = document.querySelector("#form-status");
const tablist = document.querySelector("[data-tabs]");

function onScroll() {
  if (!header) return;
  header.classList.toggle("is-scrolled", window.scrollY > 8);
}

onScroll();
window.addEventListener("scroll", onScroll, { passive: true });

if (toggle && mobileNav) {
  toggle.addEventListener("click", () => {
    const open = toggle.getAttribute("aria-expanded") === "true";
    toggle.setAttribute("aria-expanded", String(!open));
    toggle.setAttribute("aria-label", open ? "Otwórz menu" : "Zamknij menu");
    mobileNav.hidden = open;
  });

  mobileNav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      toggle.setAttribute("aria-expanded", "false");
      toggle.setAttribute("aria-label", "Otwórz menu");
      mobileNav.hidden = true;
    });
  });
}

const revealEls = document.querySelectorAll(".reveal");
if ("IntersectionObserver" in window) {
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -8% 0px" }
  );
  revealEls.forEach((el, i) => {
    el.style.transitionDelay = `${Math.min(i % 6, 4) * 60}ms`;
    io.observe(el);
  });
} else {
  revealEls.forEach((el) => el.classList.add("is-visible"));
}

const tabs = tablist ? [...tablist.querySelectorAll('[role="tab"]')] : [];
const panels = [...document.querySelectorAll('[role="tabpanel"]')];

function selectTab(id, { updateHash = false } = {}) {
  const tab = tabs.find((item) => item.dataset.tab === id);
  if (!tab) return;
  tabs.forEach((item) => {
    const on = item === tab;
    item.setAttribute("aria-selected", String(on));
    item.tabIndex = on ? 0 : -1;
  });
  panels.forEach((panel) => {
    panel.hidden = panel.dataset.panel !== id;
  });
  if (updateHash && location.hash !== `#${id}`) {
    history.replaceState(null, "", `#${id}`);
  }
  markCurrent();
}

if (tablist) {
  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      selectTab(tab.dataset.tab, { updateHash: true });
    });
  });

  tablist.addEventListener("keydown", (event) => {
    const keys = ["ArrowRight", "ArrowLeft", "Home", "End"];
    if (!keys.includes(event.key)) return;
    event.preventDefault();
    const current = tabs.findIndex((tab) => tab.getAttribute("aria-selected") === "true");
    let next = current;
    if (event.key === "ArrowRight") next = (current + 1) % tabs.length;
    if (event.key === "ArrowLeft") next = (current - 1 + tabs.length) % tabs.length;
    if (event.key === "Home") next = 0;
    if (event.key === "End") next = tabs.length - 1;
    tabs[next].focus();
    selectTab(tabs[next].dataset.tab, { updateHash: true });
  });
}

const tabIds = new Set(tabs.map((tab) => tab.dataset.tab));

function openFromHash() {
  const id = location.hash.replace("#", "");
  if (!tabIds.has(id)) return;
  selectTab(id);
  const tabsEl = document.querySelector("[data-tabs]");
  if (!tabsEl) return;
  const top = tabsEl.getBoundingClientRect().top + window.scrollY - 88;
  window.scrollTo({ top, behavior: "smooth" });
}

window.addEventListener("hashchange", openFromHash);
if (tabIds.has(location.hash.replace("#", ""))) openFromHash();

const navLinks = [...document.querySelectorAll("[data-nav]")];
const spyTargets = ["uslugi", "wspolpraca", "o-mnie", "mapa", "kontakt"]
  .map((id) => document.getElementById(id))
  .filter(Boolean);

function markCurrent() {
  let current = "";
  if (window.scrollY >= 40) {
    const line = window.scrollY + 160;
    current = "uslugi";
    spyTargets.forEach((section) => {
      if (section.offsetTop <= line) current = section.id;
    });
    if (current === "uslugi") {
      const active = tabs.find((tab) => tab.getAttribute("aria-selected") === "true");
      if (active?.dataset.tab === "szkolenia") current = "szkolenia";
    }
  }
  navLinks.forEach((link) => {
    link.classList.toggle("is-current", link.dataset.nav === current);
  });
}

markCurrent();
window.addEventListener("scroll", markCurrent, { passive: true });

const regions = [...document.querySelectorAll(".voi[data-voi]")];
const mapTip = document.querySelector("#map-tip");
const mapTipName = mapTip?.querySelector(".map-tip__name");
const mapTipText = mapTip?.querySelector(".map-tip__text");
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
  placeTip(region);
}

function hideRegion(region) {
  if (region && activeRegion !== region) return;
  activeRegion = null;
  regions.forEach((item) => item.classList.remove("is-on"));
  if (mapTip) mapTip.hidden = true;
}

regions.forEach((region) => {
  region.addEventListener("pointerenter", () => showRegion(region));
  region.addEventListener("pointerleave", () => hideRegion(region));
  region.addEventListener("mousedown", (event) => event.preventDefault());
  region.addEventListener("click", (event) => event.preventDefault());
});

document.querySelectorAll("[data-topic]").forEach((button) => {
  button.addEventListener("click", () => {
    const subject = form?.querySelector('[name="subject"]');
    if (!subject) return;
    const on = button.getAttribute("aria-pressed") === "true";
    document.querySelectorAll("[data-topic]").forEach((item) => item.setAttribute("aria-pressed", "false"));
    if (!on) {
      button.setAttribute("aria-pressed", "true");
      subject.value = button.dataset.topic;
      clearField(subject);
    } else {
      subject.value = "";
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
  clearField(input);
  return true;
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
    const data = new FormData(form);
    const fields = [...form.querySelectorAll("input, textarea")].filter((input) => input.name);
    const ok = fields.map((input) => validateField(input)).every(Boolean);
    const name = String(data.get("name") || "").trim();
    const email = String(data.get("email") || "").trim();
    const phone = String(data.get("phone") || "").trim();
    const subject = String(data.get("subject") || "").trim();
    const message = String(data.get("message") || "").trim();

    if (!ok) {
      statusEl.className = "form-status is-err m-0 min-h-[1.4em] text-[0.92rem]";
      statusEl.textContent = "Uzupełnij zaznaczone pola — wtedy przygotuję wiadomość.";
      fields.find((input) => input.getAttribute("aria-invalid") === "true")?.focus();
      return;
    }

    const endpoint = window.CONTACT_ENDPOINT || "";

    if (endpoint) {
      statusEl.className = "form-status m-0 min-h-[1.4em] text-[0.92rem] text-teal";
      statusEl.textContent = "Wysyłanie…";
      try {
        const payload = Object.fromEntries(data.entries());
        const res = await fetch(endpoint, {
          method: "POST",
          headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            ...payload,
            access_key: window.WEB3FORMS_KEY || undefined,
            subject: subject || `Zapytanie ofertowe — ${name}`,
          }),
        });
        if (!res.ok) throw new Error("send failed");
        form.reset();
        document.querySelectorAll("[data-topic]").forEach((item) => item.setAttribute("aria-pressed", "false"));
        statusEl.className = "form-status is-ok m-0 min-h-[1.4em] text-[0.92rem]";
        statusEl.textContent = "Dziękuję. Zapytanie dotarło — odezwę się osobiście.";
      } catch {
        statusEl.className = "form-status is-err m-0 min-h-[1.4em] text-[0.92rem]";
        statusEl.textContent =
          "Nie udało się wysłać formularza. Napisz na biuro.relich@gmail.com lub zadzwoń: +48 571 237 970.";
      }
      return;
    }

    const body = [
      `Imię: ${name}`,
      `E-mail: ${email}`,
      phone ? `Telefon: ${phone}` : null,
      subject ? `Temat: ${subject}` : null,
      "",
      message,
    ]
      .filter((line) => line !== null)
      .join("\n");

    const mailto = `mailto:biuro.relich@gmail.com?subject=${encodeURIComponent(
      subject || `Zapytanie ofertowe — ${name}`
    )}&body=${encodeURIComponent(body)}`;

    statusEl.className = "form-status is-ok m-0 min-h-[1.4em] text-[0.92rem]";
    statusEl.textContent =
      "Wiadomość jest gotowa. Otwieram program pocztowy — jeśli okno się nie pojawi, napisz na biuro.relich@gmail.com.";
    window.location.href = mailto;
  });
}
