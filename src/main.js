const header = document.querySelector(".site-header");
const toggle = document.querySelector(".nav-toggle");
const mobileNav = document.querySelector("#mobile-nav");
const form = document.querySelector("#contact-form");
const statusEl = document.querySelector("#form-status");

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
    mobileNav.hidden = open;
  });

  mobileNav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      toggle.setAttribute("aria-expanded", "false");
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

if (form) {
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const data = new FormData(form);
    const name = String(data.get("name") || "").trim();
    const email = String(data.get("email") || "").trim();
    const phone = String(data.get("phone") || "").trim();
    const subject = String(data.get("subject") || "").trim();
    const message = String(data.get("message") || "").trim();

    if (!name || !email || !message) {
      statusEl.textContent = "Uzupełnij imię, e-mail i wiadomość.";
      return;
    }

    const endpoint = window.CONTACT_ENDPOINT || "";

    if (endpoint) {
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
            subject: subject || `Wiadomość ze strony — ${name}`,
          }),
        });
        if (!res.ok) throw new Error("send failed");
        form.reset();
        statusEl.textContent = "Dziękuję — wiadomość została wysłana.";
      } catch {
        statusEl.textContent =
          "Nie udało się wysłać formularza. Napisz na biuro.relich@gmail.com lub zadzwoń.";
      }
      return;
    }

    const body = [
      `Imię: ${name}`,
      `E-mail: ${email}`,
      phone ? `Telefon: ${phone}` : null,
      subject ? `Placówka / temat: ${subject}` : null,
      "",
      message,
    ]
      .filter((line) => line !== null)
      .join("\n");

    const mailto = `mailto:biuro.relich@gmail.com?subject=${encodeURIComponent(
      subject || `Wiadomość ze strony — ${name}`
    )}&body=${encodeURIComponent(body)}`;

    statusEl.textContent =
      "Otwieram program pocztowy… Jeśli się nie otworzy, napisz na biuro.relich@gmail.com.";
    window.location.href = mailto;
  });
}
