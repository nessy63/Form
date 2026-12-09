const form = document.getElementById("registration-form");
const successPanel = document.getElementById("success-panel");
const submitBtn = document.getElementById("submit-btn");
const submitLabel = submitBtn.querySelector(".btn__label");

/* ---------- Helpers ---------- */

function setError(field, message) {
  const errorEl = document.getElementById(`error-${field.name}`);
  if (errorEl) {
    errorEl.textContent = message || "";
    errorEl.hidden = !message;
  }
  if (message) {
    field.setAttribute("aria-invalid", "true");
  } else {
    field.removeAttribute("aria-invalid");
  }
  return !message;
}

const validators = {
  fullname(value) {
    if (!value.trim()) return "Please enter your full name.";
    if (value.trim().length < 2) return "Please enter your full name.";
    return "";
  },
  email(value) {
    if (!value.trim()) return "Please enter your email address.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim())) {
      return "Please enter a valid email address.";
    }
    return "";
  },
  password(value) {
    if (!value) return "Please create a password.";
    if (value.length < 8) return "Password must be at least 8 characters long.";
    return "";
  },
  phone(value) {
    const digits = value.replace(/\D/g, "");
    if (value.trim() && digits.length < 7) {
      return "Please enter a valid phone number.";
    }
    return "";
  },
  dob(value) {
    if (!value) return "";
    if (new Date(value) > new Date()) return "Date of birth cannot be in the future.";
    return "";
  },
};

function validateField(field) {
  const validate = validators[field.name];
  if (!validate) return true;
  return setError(field, validate(field.value));
}

/* Phone number: digits only (runs before other input handlers) */
const phoneInput = document.getElementById("phone");
phoneInput.addEventListener("input", () => {
  const cleaned = phoneInput.value.replace(/\D/g, "");
  if (phoneInput.value !== cleaned) {
    const end = phoneInput.selectionEnd;
    const diff = phoneInput.value.length - cleaned.length;
    phoneInput.value = cleaned;
    const newPos = Math.max(0, end - diff);
    phoneInput.setSelectionRange(newPos, newPos);
  }
});

/* Validate on blur; re-validate on input once a field has an error */
form.querySelectorAll("input, select, textarea").forEach((field) => {
  field.addEventListener("blur", () => validateField(field));
  field.addEventListener("input", () => {
    if (field.getAttribute("aria-invalid") === "true") validateField(field);
  });
  field.addEventListener("change", () => {
    if (field.getAttribute("aria-invalid") === "true") validateField(field);
  });
});

/* ---------- Terms checkbox ---------- */

const terms = document.getElementById("terms");

function validateTerms() {
  return setError(terms, terms.checked ? "" : "Please agree to the terms and conditions.");
}

terms.addEventListener("change", validateTerms);

/* ---------- Password visibility toggle ---------- */

const passwordInput = document.getElementById("password");
const togglePassword = document.getElementById("toggle-password");

togglePassword.addEventListener("click", () => {
  const showing = passwordInput.type === "text";
  passwordInput.type = showing ? "password" : "text";
  togglePassword.textContent = showing ? "Show" : "Hide";
  togglePassword.setAttribute("aria-pressed", String(!showing));
  passwordInput.focus();
});

/* ---------- Password strength meter ---------- */

const strengthBar = document.getElementById("strength-bar");
const passwordHint = document.getElementById("password-hint");

function updateStrength(value) {
  if (!value) {
    strengthBar.style.width = "0";
    passwordHint.textContent =
      "Use 8+ characters with a mix of letters, numbers and symbols.";
    return;
  }

  let score = 0;
  if (value.length >= 8) score++;
  if (value.length >= 12) score++;
  if (/[a-z]/.test(value) && /[A-Z]/.test(value)) score++;
  if (/\d/.test(value)) score++;
  if (/[^A-Za-z0-9]/.test(value)) score++;

  const levels = [
    { width: "15%", color: "#dc2626", label: "Weak — add more characters and variety." },
    { width: "35%", color: "#ea580c", label: "Fair — try mixing in numbers or symbols." },
    { width: "55%", color: "#d97706", label: "Fair — almost there, add a symbol or two." },
    { width: "78%", color: "#65a30d", label: "Good — a slightly longer password would be great." },
    { width: "100%", color: "#059669", label: "Strong password." },
  ];
  const level = levels[Math.min(Math.max(score - 1, 0), levels.length - 1)];

  strengthBar.style.width = level.width;
  strengthBar.style.background = level.color;
  passwordHint.textContent = `Strength: ${level.label}`;
}

passwordInput.addEventListener("input", () => updateStrength(passwordInput.value));

/* ---------- Panda mascot ---------- */

const panda = document.getElementById("panda");
const pandaPupils = document.getElementById("panda-pupils");

function setPandaLook(x, y, rot = 0) {
  panda.style.setProperty("--look-x", `${x}px`);
  panda.style.setProperty("--look-y", `${y}px`);
  panda.style.setProperty("--look-rot", `${rot}deg`);
  // Shift pupils a bit more than the head for a lively feel.
  const px = x * 0.35;
  const py = y * 0.25;
  pandaPupils.style.transform = `translate(${px}px, ${py}px)`;
}

function resetPandaLook() {
  setPandaLook(0, 0, 0);
}

function lookAtCaret(field) {
  if (field === passwordInput) {
    // Hands are covering the eyes; keep the head tucked down a little.
    setPandaLook(0, 4, 0);
    return;
  }

  let pos = 0;
  let valLen = 0;
  let hasCaret = false;
  try {
    if (typeof field.selectionStart === "number") {
      pos = field.selectionStart;
      valLen = (field.value || "").length;
      hasCaret = true;
    }
  } catch (_) {
    // Some input types (e.g. date) don't expose selectionStart.
  }

  // Empty field: look straight ahead. Otherwise follow the caret.
  // Use a short denominator so even brief fields (e.g. Email) show clear movement.
  const ratio = hasCaret && valLen > 0 ? Math.min(pos / Math.max(valLen, 10), 1) : 0.5;
  const x = (ratio - 0.5) * 36;
  const y = 7;
  const rot = (ratio - 0.5) * 8;
  setPandaLook(x, y, rot);
}

function coverPandaEyes(cover) {
  panda.classList.toggle("panda--covered", cover);
}

// Track focus across the form so the panda reacts to the active field (all inputs,
// including full name, email, phone, address, etc.).
form.querySelectorAll("input, select, textarea").forEach((field) => {
  field.addEventListener("focus", () => {
    coverPandaEyes(field === passwordInput);
    lookAtCaret(field);
  });
  field.addEventListener("input", () => lookAtCaret(field));
  field.addEventListener("click", () => lookAtCaret(field));
  field.addEventListener("keyup", () => lookAtCaret(field));
});

// Follow the caret even when it moves with arrow keys / selection.
document.addEventListener("selectionchange", () => {
  const active = document.activeElement;
  if (!active) return;
  if (active === passwordInput || active === togglePassword) {
    coverPandaEyes(true);
    setPandaLook(0, 4, 0);
    return;
  }
  if (form.contains(active)) {
    lookAtCaret(active);
  }
});

// Keep eyes covered while the show/hide toggle is focused.
togglePassword.addEventListener("focus", () => {
  coverPandaEyes(true);
  setPandaLook(0, 4, 0);
});

// When leaving the form fields, relax back to neutral.
form.addEventListener("focusout", (event) => {
  const next = event.relatedTarget;
  if (next && (form.contains(next) || next === togglePassword)) return;
  coverPandaEyes(false);
  resetPandaLook();
});

// A small idle blink so the panda feels alive (never while covering its eyes).
function scheduleBlink() {
  const delay = 2200 + Math.random() * 2800;
  setTimeout(() => {
    if (!panda.classList.contains("panda--covered")) {
      panda.classList.add("panda--blink");
      setTimeout(() => {
        panda.classList.remove("panda--blink");
        scheduleBlink();
      }, 160);
    } else {
      scheduleBlink();
    }
  }, delay);
}
scheduleBlink();

/* ---------- Submit & reset ---------- */

form.addEventListener("submit", (event) => {
  event.preventDefault();

  let firstInvalid = null;
  const check = (field) => {
    if (!validateField(field) && !firstInvalid) firstInvalid = field;
  };

  ["fullname", "email", "password", "phone", "dob"].forEach((name) => {
    check(form.elements[name]);
  });
  if (!validateTerms() && !firstInvalid) firstInvalid = terms;

  if (firstInvalid) {
    firstInvalid.focus();
    return;
  }

  submitBtn.disabled = true;
  submitBtn.classList.add("is-loading");
  submitLabel.textContent = "Creating account…";

  setTimeout(() => {
    const name = form.elements.fullname.value.trim().split(" ")[0];
    const email = form.elements.email.value.trim();
    document.getElementById("success-message").textContent =
      `Thanks, ${name}! We sent a confirmation link to ${email}.`;

    form.hidden = true;
    successPanel.hidden = false;
  }, 900);
});

form.addEventListener("reset", () => {
  /* Runs before native reset, so clear state on the next tick */
  setTimeout(() => {
    form.querySelectorAll("[aria-invalid]").forEach((field) =>
      field.removeAttribute("aria-invalid")
    );
    form.querySelectorAll(".field__error").forEach((el) => {
      el.textContent = "";
      el.hidden = true;
    });
    updateStrength("");
  }, 0);
});

document.getElementById("register-another").addEventListener("click", () => {
  successPanel.hidden = true;
  form.hidden = false;
  form.reset();
  form.dispatchEvent(new Event("reset", { bubbles: true }));
  submitBtn.disabled = false;
  submitBtn.classList.remove("is-loading");
  submitLabel.textContent = "Register";
  document.getElementById("fullname").focus();
});
