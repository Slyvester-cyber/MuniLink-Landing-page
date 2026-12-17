import {
  BOOKING_URL, bookingLinkAttributes, readIntake, submitIntake, validateIntake,
  submitChecklistRequest, validateChecklistRequest,
} from "./form.js";

// Form, booking and checklist-capture logic below is carried over unchanged from the v1 landing.
// v2 adds: the award-file hero (as found / as filed) and the self-check meter. Vanilla JS, no deps.

const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

const transition = (callback) => {
  if (document.startViewTransition && !motionQuery.matches) {
    document.startViewTransition(callback);
  } else {
    callback();
  }
};

const header = document.querySelector("[data-header]");
const syncHeader = () => header?.classList.toggle("is-scrolled", window.scrollY > 24);
window.addEventListener("scroll", syncHeader, { passive: true });
syncHeader();

// ---- Booking links: point every [data-booking] button at BOOKING_URL once it is a real URL ----
if (/^https?:\/\//i.test(BOOKING_URL)) {
  document.querySelectorAll("[data-booking]").forEach((link) => {
    for (const [key, value] of Object.entries(bookingLinkAttributes(BOOKING_URL))) link.setAttribute(key, value);
  });
}

// ---- Discovery-call intake form (FormSubmit AJAX, mailto fallback) ----
const form = document.querySelector("[data-intake-form]");
const thanks = document.querySelector("[data-intake-thanks]");

const showErrors = (target, errors, prefix = "e-") => {
  target.querySelectorAll("[aria-invalid]").forEach((el) => el.removeAttribute("aria-invalid"));
  target.querySelectorAll(".field-error").forEach((el) => { el.textContent = ""; });
  let first = null;
  for (const [name, message] of Object.entries(errors)) {
    const inputs = target.querySelectorAll(`[name="${name}"]`);
    inputs.forEach((input) => input.setAttribute("aria-invalid", "true"));
    const holder = document.getElementById(`${prefix}${name}`);
    if (holder) holder.textContent = message;
    first ??= inputs[0];
  }
  first?.focus();
};

form?.addEventListener("submit", async (event) => {
  event.preventDefault();
  const data = readIntake(new FormData(form));
  const errors = validateIntake(data);
  showErrors(form, errors);
  if (Object.keys(errors).length) return;

  const button = form.querySelector('[type="submit"]');
  button.disabled = true;
  button.setAttribute("aria-busy", "true");
  try {
    const result = await submitIntake(data);
    thanks.querySelector("[data-mailto-fallback]")?.setAttribute("href", result.url);
    if (result.method === "mailto") {
      thanks.querySelector("h3").textContent = "Almost done: send the email that just opened.";
      thanks.querySelector("[data-thanks-message]").textContent = "Your email app should have opened with your details filled in. Send it, and we will reply to agree a time for the call.";
      thanks.querySelector("[data-thanks-fallback]")?.removeAttribute("hidden");
      window.location.href = result.url;
    }
    transition(() => { form.hidden = true; thanks.hidden = false; thanks.focus(); });
  } finally {
    button.disabled = false;
    button.removeAttribute("aria-busy");
  }
});

// ---- Optional checklist capture (the checklist itself stays open) ----
const captureForm = document.querySelector("[data-checklist-form]");
captureForm?.addEventListener("submit", async (event) => {
  event.preventDefault();
  const data = readIntake(new FormData(captureForm));
  const errors = validateChecklistRequest(data);
  showErrors(captureForm, errors, "ce-");
  if (Object.keys(errors).length) return;
  const status = captureForm.querySelector("[data-capture-status]");
  const button = captureForm.querySelector('[type="submit"]');
  button.disabled = true;
  try {
    const result = await submitChecklistRequest(data);
    if (result.method === "endpoint") {
      status.textContent = "Thank you. We will email the printable checklist to you shortly.";
      captureForm.querySelectorAll("input:not([type=checkbox])").forEach((input) => { input.value = ""; });
      captureForm.querySelector("[name=consent]").checked = false;
    } else {
      status.innerHTML = "";
      status.append("Your email app should have opened with the request filled in. ");
      const link = Object.assign(document.createElement("a"), { href: result.url, textContent: "Open it again" });
      status.append(link, ".");
      window.location.href = result.url;
    }
  } finally {
    button.disabled = false;
  }
});

document.querySelectorAll("[data-print]").forEach((button) => button.addEventListener("click", () => window.print()));

document.querySelectorAll("[data-year]").forEach((node) => { node.textContent = new Date().getFullYear(); });


// ---- Hero: the award file, as found and as filed ----
const file = document.querySelector("[data-file]");
if (file) {
  const docs = [...file.querySelectorAll(".doc")];
  const buttons = [...file.querySelectorAll("[data-file-show]")];
  const count = file.querySelector("[data-file-count]");
  const fill = file.querySelector("[data-file-fill]");
  const total = docs.length;
  let userTouched = false;

  const show = (state) => {
    file.dataset.state = state;
    let filed = 0;
    for (const doc of docs) {
      const where = doc.querySelector(".doc-where");
      const text = where.dataset[state];
      where.textContent = text;
      const isFiled = text.startsWith("Tab");
      doc.classList.toggle("is-filed", isFiled);
      doc.classList.toggle("is-missing", text === "Not found");
      if (isFiled) filed += 1;
    }
    count.textContent = String(filed);
    fill.style.setProperty("--fill", String(filed / total));
    for (const button of buttons) button.setAttribute("aria-pressed", String(button.dataset.fileShow === state));
  };

  buttons.forEach((button) => button.addEventListener("click", () => { userTouched = true; show(button.dataset.fileShow); }));

  if (motionQuery.matches) {
    // No animation: show the finished file straight away; the toggle still compares both states.
    show("filed");
  } else {
    show("found");
    // One orchestrated moment: once the file is on screen, it assembles itself.
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      setTimeout(() => { if (!userTouched) show("filed"); }, 1400);
    }, { threshold: 0.5 });
    observer.observe(file);
  }
}

// ---- Self-check: evidence completeness meter (nothing leaves the page) ----
const selfcheck = document.querySelector("[data-selfcheck]");
if (selfcheck) {
  const boxes = [...selfcheck.querySelectorAll('input[name="sc"]')];
  const count = selfcheck.querySelector("[data-selfcheck-count]");
  const fill = selfcheck.querySelector("[data-selfcheck-fill]");
  const message = selfcheck.querySelector("[data-selfcheck-message]");
  const messages = (n, total) => {
    if (n === 0) return "Tick each document you could produce today.";
    if (n === total) return "On these six, the file looks complete. Test it against all 15 before fieldwork.";
    const gaps = total - n;
    return `${gaps} ${gaps === 1 ? "gap" : "gaps"} to close. Each unticked item is evidence you would need to find before the auditors ask.`;
  };
  const update = () => {
    const n = boxes.filter((box) => box.checked).length;
    count.textContent = String(n);
    fill.style.setProperty("--fill", String(n / boxes.length));
    message.textContent = messages(n, boxes.length);
  };
  selfcheck.addEventListener("change", update);
  selfcheck.addEventListener("submit", (event) => event.preventDefault());
  update();
}
