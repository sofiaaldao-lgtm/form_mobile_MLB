(() => {
  // App entrypoint (sin animaciones aún).
  // GSAP ya está cargado en `window.gsap` (si el CDN está disponible).

  const screen = document.querySelector("[data-node-id='9664:15884']");
  if (!screen) return;

  const cpfInput = document.getElementById("cpf-input");
  const privacyCheckbox = document.getElementById("privacy-checkbox");
  const heroContinue = document.getElementById("hero-continue");
  const cpfField = cpfInput ? cpfInput.closest(".textfield-simple") : null;
  const cpfError = document.getElementById("cpf-error");
  const legal = document.getElementById("legal");

  const modal = document.getElementById("modal-form");
  const modalClose = document.getElementById("modal-close");
  const modalContinue = document.getElementById("modal-continue");
  const fullNameInput = document.getElementById("full-name-input");
  const phoneInput = document.getElementById("phone-input");
  const emailInput = document.getElementById("email-input");
  const fullNameField = fullNameInput ? fullNameInput.closest(".textfield") : null;
  const phoneField = phoneInput ? phoneInput.closest(".textfield-split") : null;
  const emailField = emailInput ? emailInput.closest(".textfield") : null;

  const feedbackModal = document.getElementById("feedback-modal");
  const feedbackClose = document.getElementById("feedback-close");
  const feedbackCta = document.getElementById("feedback-cta");

  if (
    !cpfInput ||
    !privacyCheckbox ||
    !heroContinue ||
    !cpfField ||
    !cpfError ||
    !legal ||
    !modal ||
    !modalClose ||
    !modalContinue ||
    !fullNameInput ||
    !phoneInput ||
    !emailInput ||
    !fullNameField ||
    !phoneField ||
    !emailField ||
    !feedbackModal ||
    !feedbackClose ||
    !feedbackCta
  )
    return;

  let cpfTouched = false;
  let submitAttempted = false;
  let modalSubmitAttempted = false;

  function digitsOnly(value) {
    return String(value || "").replace(/\D/g, "");
  }

  function formatCpf(value) {
    const d = digitsOnly(value).slice(0, 11);
    const p1 = d.slice(0, 3);
    const p2 = d.slice(3, 6);
    const p3 = d.slice(6, 9);
    const p4 = d.slice(9, 11);
    if (d.length <= 3) return p1;
    if (d.length <= 6) return `${p1}.${p2}`;
    if (d.length <= 9) return `${p1}.${p2}.${p3}`;
    return `${p1}.${p2}.${p3}-${p4}`;
  }

  function isValidCpf(value) {
    const cpf = digitsOnly(value);
    if (cpf.length !== 11) return false;
    if (/^(\d)\1{10}$/.test(cpf)) return false;

    const calcDigit = (base, factorStart) => {
      let sum = 0;
      for (let i = 0; i < base.length; i += 1) {
        sum += Number(base[i]) * (factorStart - i);
      }
      const mod = sum % 11;
      return mod < 2 ? 0 : 11 - mod;
    };

    const d1 = calcDigit(cpf.slice(0, 9), 10);
    if (d1 !== Number(cpf[9])) return false;
    const d2 = calcDigit(cpf.slice(0, 10), 11);
    return d2 === Number(cpf[10]);
  }

  function updateLegalErrorUI() {
    const shouldShow = submitAttempted && !privacyCheckbox.checked;
    legal.classList.toggle("legal--error", shouldShow);
  }

  function isCpfValidForSubmit() {
    return isValidCpf(cpfInput.value);
  }

  function updateCpfErrorUI(mode) {
    const digits = digitsOnly(cpfInput.value);
    const valid = isValidCpf(cpfInput.value);

    let shouldShow = false;
    let message = "";

    if (mode === "submit") {
      shouldShow = digits.length === 0 || !valid;
      message = digits.length === 0 ? "Campo obrigatório" : "Informe um formato válido";
    } else {
      // typing/blur: solo mostramos si el usuario ya tocó el campo o ya intentó continuar,
      // y solo si hay algún dígito (evita mostrar "Campo obrigatório" al blur).
      shouldShow = (cpfTouched || submitAttempted) && digits.length > 0 && !valid;
      message = "Informe um formato válido";
    }

    cpfField.classList.toggle("textfield-simple--error", shouldShow);
    cpfInput.setAttribute("aria-invalid", shouldShow ? "true" : "false");

    if (shouldShow) {
      cpfError.querySelector(".textfield-simple__error-text").textContent = message;
    }
  }

  function tryProceed() {
    submitAttempted = true;
    cpfTouched = true;

    updateCpfErrorUI("submit");
    updateLegalErrorUI();

    const cpfOk = isCpfValidForSubmit();
    const legalOk = privacyCheckbox.checked;

    if (cpfOk && legalOk) {
      openModal();
      return;
    }

    if (!cpfOk) {
      cpfInput.focus();
      return;
    }

    if (!legalOk) {
      privacyCheckbox.focus();
    }
  }

  function openModal() {
    modal.classList.add("modal-form--open");
    modal.setAttribute("aria-hidden", "false");

    modalSubmitAttempted = false;
    fullNameField.classList.remove("textfield--error");
    phoneField.classList.remove("textfield-split--error");
    emailField.classList.remove("textfield--error");
    fullNameInput.setAttribute("aria-invalid", "false");
    phoneInput.setAttribute("aria-invalid", "false");
    emailInput.setAttribute("aria-invalid", "false");

    const firstModalInput = modal.querySelector("input");
    if (firstModalInput) firstModalInput.focus();
  }

  function closeModal() {
    modal.classList.remove("modal-form--open");
    modal.setAttribute("aria-hidden", "true");
    cpfInput.focus();
  }

  function openFeedback() {
    modal.classList.remove("modal-form--open");
    modal.setAttribute("aria-hidden", "true");

    feedbackModal.classList.add("feedback-modal--open");
    feedbackModal.setAttribute("aria-hidden", "false");

    feedbackCta.focus();
  }

  function closeFeedback() {
    feedbackModal.classList.remove("feedback-modal--open");
    feedbackModal.setAttribute("aria-hidden", "true");
    cpfInput.focus();
  }

  cpfInput.addEventListener("input", () => {
    const next = formatCpf(cpfInput.value);
    if (cpfInput.value !== next) {
      cpfInput.value = next;
      // Formateo inserta separadores; mantenemos el cursor al final para evitar saltos raros.
      cpfInput.setSelectionRange(next.length, next.length);
    }
    updateCpfErrorUI("typing");
  });

  cpfInput.addEventListener("blur", () => {
    cpfTouched = true;
    updateCpfErrorUI("blur");
  });

  cpfInput.addEventListener("keydown", (e) => {
    if (e.key !== "Enter") return;
    tryProceed();
  });

  privacyCheckbox.addEventListener("change", () => {
    updateLegalErrorUI();
  });

  heroContinue.addEventListener("click", () => {
    tryProceed();
  });

  modalClose.addEventListener("click", closeModal);

  function isValidFullName(value) {
    const cleaned = String(value || "").trim().replace(/\s+/g, " ");
    if (cleaned.length === 0) return false;
    const parts = cleaned.split(" ");
    return parts.length >= 2;
  }

  function isValidPhone(value) {
    const digits = digitsOnly(value);
    // BR phone without country prefix: 10 or 11 digits
    return digits.length === 10 || digits.length === 11;
  }

  function isValidEmail(value) {
    const email = String(value || "").trim();
    if (email.length === 0) return false;
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  function updateModalErrorsUI() {
    const nameOk = isValidFullName(fullNameInput.value);
    const phoneOk = isValidPhone(phoneInput.value);
    const emailOk = isValidEmail(emailInput.value);

    const show = modalSubmitAttempted;

    fullNameField.classList.toggle("textfield--error", show && !nameOk);
    phoneField.classList.toggle("textfield-split--error", show && !phoneOk);
    emailField.classList.toggle("textfield--error", show && !emailOk);

    fullNameInput.setAttribute("aria-invalid", show && !nameOk ? "true" : "false");
    phoneInput.setAttribute("aria-invalid", show && !phoneOk ? "true" : "false");
    emailInput.setAttribute("aria-invalid", show && !emailOk ? "true" : "false");

    return { nameOk, phoneOk, emailOk };
  }

  function trySubmitModal() {
    modalSubmitAttempted = true;
    const { nameOk, phoneOk, emailOk } = updateModalErrorsUI();
    if (nameOk && phoneOk && emailOk) {
      openFeedback();
      return;
    }
    if (!nameOk) {
      fullNameInput.focus();
      return;
    }
    if (!phoneOk) {
      phoneInput.focus();
      return;
    }
    emailInput.focus();
  }

  modalContinue.addEventListener("click", trySubmitModal);

  [fullNameInput, phoneInput, emailInput].forEach((el) => {
    el.addEventListener("input", () => {
      if (!modalSubmitAttempted) return;
      updateModalErrorsUI();
    });
  });

  feedbackClose.addEventListener("click", closeFeedback);

  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    if (feedbackModal.classList.contains("feedback-modal--open")) {
      closeFeedback();
      return;
    }
    if (modal.classList.contains("modal-form--open")) {
      closeModal();
    }
  });

  // Estado inicial
  updateLegalErrorUI();
  updateCpfErrorUI("typing");
})();
