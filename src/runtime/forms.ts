import { onLanguageChange, translate } from "./language";

interface ConsentPreferences {
  a: boolean;
  m: boolean;
}

interface EnquiryPayload {
  name: string;
  phone: string;
  interest: string;
  consent: "yes";
  intent: string;
  page: string;
  time: string;
}

type FormField = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;
type EnquiryMode = "enquiry" | "brochure" | "brochure-confirmed";

const all = <T extends Element = HTMLElement>(selector: string, context: ParentNode = document): T[] =>
  Array.from(context.querySelectorAll<T>(selector));

const first = <T extends Element = HTMLElement>(selector: string, context: ParentNode = document): T | null =>
  context.querySelector<T>(selector);

const formField = <T extends FormField>(form: HTMLFormElement, name: string): T | null => {
  const field = form.elements.namedItem(name);
  return field instanceof HTMLInputElement || field instanceof HTMLSelectElement || field instanceof HTMLTextAreaElement
    ? (field as T)
    : null;
};

export function initializeForms(): void {
  const config = window.MS;
  const zohoForm = first<HTMLFormElement>("#webform7723618000000737052");
  if (zohoForm) {
    const returnUrl = formField<HTMLInputElement>(zohoForm, "returnURL");
    if (returnUrl) {
      // Zoho resets the shared form after submission. Keep the redirect for later requests.
      returnUrl.defaultValue = new URL("?enquiry=received#contact", window.location.href).href;
      returnUrl.value = returnUrl.defaultValue;
    }

    const runtimeUrl = "https://crm.zoho.com/crm/javascript/webform-runtime.js";
    const analyticsUrl = "https://crm.zohopublic.com/crm/WebFormAnalyticsServeServlet?rid=33f6266a81b3d6f543e0784d833bc9770d760f35cfb2bfad52c1b7026dc3bc0374c90775e9ab8f299abbb336cc96cfb6gid5ecb2bfff9490ede08d83182c8d385a1e20684a350d3a9874edee7e0c941fa18gid0f1c2b8955b622642f75e086bded7d7bc7325eb3c72423d179af765a923773fcgid82e40ba3869f4c8a822861cd5598fa73097b9c97216e559d9bb2cc69610f0eac&tw=008ef2a760b4d66c0e37b34333176b30b2c20747da5e71e173ac49f9a711dbdf&version=v2";
    const appendScript = (src: string, id?: string, onload?: () => void): void => {
      if (Array.from(document.scripts).some((script) => script.src === src)) return;
      const script = document.createElement("script");
      if (id) script.id = id;
      script.src = src;
      script.async = false;
      if (onload) script.onload = onload;
      script.onerror = () => console.error("Milton Solar: Zoho form script could not be loaded.");
      document.body.append(script);
    };
    appendScript(runtimeUrl, undefined, () => {
      appendScript(analyticsUrl, "wf_anal", () => {
        // A visitor can enter a field before Zoho attaches its focusin/focusout pair.
        // Initialise that field without moving focus or interrupting typing.
        const active = document.activeElement;
        if (active?.matches("input, select") && zohoForm.contains(active)) {
          active.dispatchEvent(new FocusEvent("focusin", { bubbles: true }));
        }
      });
    });
  }

  const onlyDigits = (value: string): string => value.replace(/\D/g, "");
  const phoneDigits = onlyDigits(config.PHONE);
  const whatsappDigits = onlyDigits(config.WA);
  const phoneAvailable = phoneDigits.length >= 10 && phoneDigits.length <= 15 && !/^0+$/.test(phoneDigits);
  const whatsappAvailable = whatsappDigits.length >= 8 && whatsappDigits.length <= 15 && !/^0+$/.test(whatsappDigits);
  const unavailableMessage = phoneAvailable
    ? "Online enquiries are temporarily unavailable. Please call the sales team using the number shown."
    : "Online enquiries are temporarily unavailable. Please try again later.";
  const validPhone = (value: string): boolean => {
    const digits = onlyDigits(value);
    return digits.length >= 10 && /^[6-9]\d{9}$/.test(digits.slice(-10));
  };
  const track = (name: string, parameters: Record<string, unknown> = {}): void => {
    if (!config._a || !window.gtag) return;
    try {
      window.gtag("event", name, parameters);
    } catch {
      // Tracking must not interfere with an enquiry.
    }
  };

  if (!phoneAvailable && !whatsappAvailable && !config.ENDPOINT) {
    console.warn("Milton Solar: add a real phone or WhatsApp number, or connect an enquiry endpoint.");
  }

  all<HTMLAnchorElement>("[data-phone-link]").forEach((link) => {
    const row = link.closest<HTMLElement>("li");
    if (!phoneAvailable) {
      link.hidden = true;
      if (row) row.hidden = true;
      return;
    }
    link.href = `tel:+${phoneDigits}`;
    if (link.hasAttribute("data-phone-label")) link.textContent = config.PHONE_LABEL || `+${phoneDigits}`;
    link.hidden = false;
    if (row) row.hidden = false;
  });
  const rera = first<HTMLElement>("#rera");
  const whatsappLinks = all<HTMLAnchorElement>("[data-wa]");
  const renderContactDetails = (): void => {
    if (rera && config.RERA) rera.textContent = `${translate("MahaRERA Reg. No.")} ${config.RERA}`;
    if (whatsappAvailable) whatsappLinks.forEach((link) => {
      link.href = `https://wa.me/${whatsappDigits}?text=${encodeURIComponent(translate(config.MSG))}`;
      link.hidden = false;
    });
  };
  renderContactDetails();
  onLanguageChange(renderContactDetails);

  const enquiryDialog = first<HTMLDialogElement>("#enq-md");
  const enquiryPanel = first<HTMLElement>(".zoho-enquiry");
  const enquiryModalSlot = first<HTMLElement>("#enquiry-modal-slot", enquiryDialog || document);
  const enquiryPlaceholder = first<HTMLElement>(".ct-form-placeholder");
  const privacyDialog = first<HTMLDialogElement>("#priv");
  const enquiryTitle = first<HTMLElement>("#enq-title");
  const enquiryIntro = first<HTMLElement>(".zoho-enquiry .ct-fh p");
  const submitInput = first<HTMLInputElement>("#formsubmit");
  const interest = first<HTMLSelectElement>("#LEADCF1");
  const formContainer = first<HTMLElement>("#crmWebToEntityForm");
  const brochureDone = first<HTMLButtonElement>(".brochure-done");
  const confirmation = first<HTMLElement>("#enquiry-confirmation");
  const initialTitle = enquiryTitle?.textContent || "";
  const initialIntro = enquiryIntro?.textContent || "";
  const brochureRequestKey = "ms-brochure-requested";
  let enquiryMode: EnquiryMode = "enquiry";
  let interestBeforeBrochure: string | undefined;
  let brochureSubmissionPending = false;

  const showEnquiryMode = (mode: EnquiryMode): void => {
    enquiryMode = mode;
    const requesting = mode === "brochure";
    const confirmed = mode === "brochure-confirmed";

    if (enquiryTitle) {
      enquiryTitle.textContent = translate(confirmed ? "Thank you for your request" : requesting ? "Request the Hingani brochure" : initialTitle);
    }
    if (enquiryIntro) {
      enquiryIntro.textContent = translate(confirmed
        ? "The Milton Solar team will send you the Hingani brochure separately."
        : requesting ? "Share your name and mobile number. Our team will send you the brochure later." : initialIntro);
    }
    if (submitInput) submitInput.value = translate(requesting ? "Send request" : "Send enquiry");
    if (formContainer) formContainer.hidden = confirmed;
    if (brochureDone) brochureDone.hidden = !confirmed;
  };
  const syncInterest = (): void => showEnquiryMode(interest?.value === "Brochure" ? "brochure" : "enquiry");
  syncInterest();
  interest?.addEventListener("change", syncInterest);
  onLanguageChange(() => showEnquiryMode(enquiryMode));

  if (zohoForm) {
    const requiredMessages: Record<string, string> = {
      Last_Name: "Please enter your name.",
      Mobile: "Please enter your mobile number.",
      LEADCF52: "Please confirm that we may contact you.",
    };
    const requiredFields = all<HTMLInputElement>("input[required]", zohoForm);
    requiredFields.forEach((field) => {
      field.addEventListener("invalid", () => {
        if (document.documentElement.lang === "mr" && field.validity.valueMissing && requiredMessages[field.id]) {
          field.setCustomValidity(translate(requiredMessages[field.id]));
        }
      });
      field.addEventListener("input", () => field.setCustomValidity(""));
    });
    onLanguageChange(() => requiredFields.forEach((field) => field.setCustomValidity("")));
  }

  const rememberBrochureSubmission = (pending: boolean): void => {
    brochureSubmissionPending = pending;
    try {
      if (pending) sessionStorage.setItem(brochureRequestKey, String(Date.now()));
      else sessionStorage.removeItem(brochureRequestKey);
    } catch {
      // The on-page Zoho confirmation still works without session storage.
    }
  };

  const splash = first<HTMLElement>("#wf_splash");
  const configAnchor = zohoForm?.querySelector<HTMLElement>(".wfaWebformConfigAnchor");
  const loadError = first<HTMLElement>("#enquiry-load-error");
  zohoForm?.addEventListener("submit", (event) => {
    if (!configAnchor?.dataset.wfaInitDone) {
      event.preventDefault();
      if (loadError) loadError.hidden = false;
      return;
    }
    if (loadError) loadError.hidden = true;
    rememberBrochureSubmission(interest?.value === "Brochure");
  }, { capture: true });

  const autoPromptKey = "ms-enquiry-auto-prompted";
  let autoPrompted = false;
  try {
    autoPrompted = sessionStorage.getItem(autoPromptKey) === "1";
  } catch {
    // The popup still works when browser storage is unavailable.
  }
  const markAutoPrompted = (): void => {
    autoPrompted = true;
    try {
      sessionStorage.setItem(autoPromptKey, "1");
    } catch {
      // Keep the in-memory flag for this page view.
    }
  };
  const openEnquiry = (focusName = true): void => {
    if (!enquiryDialog || enquiryDialog.open) return;
    markAutoPrompted();
    if (enquiryPanel && enquiryModalSlot && enquiryPanel.parentElement !== enquiryModalSlot) {
      if (enquiryPlaceholder) {
        enquiryPlaceholder.style.minHeight = `${enquiryPanel.offsetHeight}px`;
        enquiryPlaceholder.hidden = false;
      }
      enquiryModalSlot.append(enquiryPanel);
    }
    const closeButton = first<HTMLButtonElement>(".md-x button", enquiryDialog);
    const nameInput = first<HTMLInputElement>("#Last_Name", enquiryDialog);
    const target = focusName && matchMedia("(pointer: fine)").matches ? nameInput : closeButton;
    target?.setAttribute("autofocus", "");
    enquiryDialog.showModal();
    target?.removeAttribute("autofocus");
  };

  const confirmBrochureRequest = (): void => {
    rememberBrochureSubmission(false);
    if (splash) splash.style.display = "none";
    showEnquiryMode("brochure-confirmed");
    openEnquiry(false);
    brochureDone?.focus();
  };
  brochureDone?.addEventListener("click", () => enquiryDialog?.close());

  if (splash) {
    // Zoho displays this element after accepting a splash-message submission.
    new MutationObserver(() => {
      if (brochureSubmissionPending && splash.style.display !== "none") confirmBrochureRequest();
    }).observe(splash, { attributes: true, attributeFilter: ["style"] });
  }

  const returnEnquiryToContact = (): void => {
    if (!enquiryPanel || !enquiryPlaceholder) return;
    // The popup shares the contact form. Undo its preselection if the visitor cancels.
    if (interest?.value === "Brochure") {
      if (enquiryMode === "brochure-confirmed") interest.value = "-None-";
      else if (interestBeforeBrochure !== undefined) interest.value = interestBeforeBrochure;
    }
    interestBeforeBrochure = undefined;
    syncInterest();
    if (confirmation) confirmation.hidden = true;
    if (loadError) loadError.hidden = true;
    enquiryPlaceholder.after(enquiryPanel);
    enquiryPlaceholder.hidden = true;
  };
  enquiryDialog?.addEventListener("close", returnEnquiryToContact);
  enquiryDialog?.addEventListener("click", (event) => {
    if (event.target === enquiryDialog) enquiryDialog.close();
  });
  privacyDialog?.addEventListener("click", (event) => {
    if (event.target === privacyDialog) privacyDialog.close();
  });

  const params = new URLSearchParams(window.location.search);
  if (params.get("enquiry") === "received") {
    let brochureReturn = false;
    try {
      const requestedAt = Number(sessionStorage.getItem(brochureRequestKey));
      const elapsed = Date.now() - requestedAt;
      brochureReturn = requestedAt > 0 && elapsed >= 0 && elapsed < 15 * 60 * 1000;
    } catch {
      // Without storage, the regular enquiry confirmation can still be shown.
    }
    if (brochureReturn) confirmBrochureRequest();
    else {
      if (confirmation) confirmation.hidden = false;
      openEnquiry(false);
    }
  } else if (!autoPrompted) {
    window.setTimeout(() => {
      if (autoPrompted || enquiryPanel?.contains(document.activeElement)) return;
      const openDialog = first<HTMLDialogElement>("dialog[open]");
      if (openDialog) {
        openDialog.addEventListener("close", () => {
          if (!autoPrompted) openEnquiry(false);
        }, { once: true });
        return;
      }
      openEnquiry(false);
    }, 4000);
  }

  document.addEventListener("click", (event) => {
    if (!(event.target instanceof Element)) return;

    const trigger = event.target.closest<HTMLElement>("[data-ev]");
    if (trigger?.dataset.ev) track(trigger.dataset.ev);

    if (event.target.closest("[data-priv]")) {
      event.preventDefault();
      privacyDialog?.showModal();
      return;
    }

    const enquiryTrigger = event.target.closest<HTMLElement>("[data-enq]");
    if (!enquiryTrigger || !enquiryDialog) return;

    event.preventDefault();
    if (interest && enquiryTrigger.dataset.enq === "Brochure") {
      interestBeforeBrochure = interest.value;
      interest.value = "Brochure";
    } else if (interest && interest.value === "-None-") {
      const category = enquiryTrigger.dataset.enq?.toLowerCase() || "";
      if (category.includes("ews")) interest.value = "EWS row home";
      else if (category.includes("lig")) interest.value = "LIG apartment (G+3)";
      else if (category.includes("amenities")) interest.value = "Amenities / general enquiry";
    }
    syncInterest();
    openEnquiry();
  });

  const messages: Record<string, string> = {
    name: "Please enter your name.",
    phone: "Please enter a valid 10-digit mobile number.",
  };

  const checkField = (field: FormField): boolean => {
    if (field.name === "phone") field.setCustomValidity(!field.value || validPhone(field.value) ? "" : "bad");

    const wrapper = field.closest<HTMLElement>(".fld");
    if (!wrapper) return field.checkValidity();

    const valid = field.checkValidity();
    wrapper.classList.toggle("bad", !valid);
    const error = first<HTMLElement>(".err", wrapper);
    if (error) error.textContent = valid ? "" : translate(messages[field.name] || "");
    return valid;
  };

  const send = async (data: EnquiryPayload): Promise<boolean> => {
    if (config.ENDPOINT) {
      const response = await fetch(config.ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error("The enquiry endpoint did not accept the submission.");
      return true;
    }

    const message = [
      translate("New enquiry: Hingani township"),
      `${translate("Name")}: ${data.name}`,
      `${translate("Mobile")}: ${data.phone}`,
      data.interest && `${translate("Interested in:")} ${translate(data.interest)}`,
    ]
      .filter(Boolean)
      .join("\n");
    if (!whatsappAvailable) throw new Error("WhatsApp is not configured for this site.");
    const url = `https://wa.me/${whatsappDigits}?text=${encodeURIComponent(message)}`;
    window.open(url, "_blank", "noopener") || (window.location.href = url);
    return false;
  };

  all<HTMLFormElement>("form.ct-form").forEach((form) => {
    const status = first<HTMLElement>(".ct-note", form);
    const submitButton = first<HTMLButtonElement>(".sub", form);
    if (!status || !submitButton) return;

    all<FormField>("input,select,textarea", form).forEach((field) => {
      if (field.closest(".hp")) return;
      field.addEventListener("blur", () => {
        if (field.value) checkField(field);
      });
      field.addEventListener("input", () => {
        if (field.closest(".fld.bad")) checkField(field);
      });
    });

    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      if (!config.ENDPOINT && !whatsappAvailable) {
        status.textContent = translate(unavailableMessage);
        status.className = "ct-note no";
        return;
      }
      status.className = "ct-note";
      let valid = true;
      let firstInvalid: FormField | HTMLInputElement | null = null;

      all<FormField>(".fld input,.fld select,.fld textarea", form).forEach((field) => {
        if (!checkField(field)) {
          valid = false;
          firstInvalid ||= field;
        }
      });

      const consent = formField<HTMLInputElement>(form, "consent");
      if (!consent?.checked) {
        valid = false;
        firstInvalid ||= consent;
      }

      if (!valid) {
        status.textContent = translate("Please fix the highlighted fields.");
        status.classList.add("no");
        firstInvalid?.focus();
        return;
      }

      if (formField<HTMLInputElement>(form, "website")?.value) return;

      const data: EnquiryPayload = {
        name: formField<HTMLInputElement>(form, "name")?.value.trim() || "",
        phone: formField<HTMLInputElement>(form, "phone")?.value.trim() || "",
        interest: formField<HTMLSelectElement>(form, "interest")?.value || "",
        consent: "yes",
        intent: form.dataset.intent || "enquiry",
        page: window.location.href,
        time: new Date().toISOString(),
      };

      submitButton.disabled = true;
      try {
        const sentToEndpoint = await send(data);
        if (sentToEndpoint) track("generate_lead", { intent: data.intent });
        else track("whatsapp_enquiry_handoff", { intent: data.intent });

        status.textContent = sentToEndpoint
          ? translate("Thank you, {name}. We have your enquiry and will contact you shortly.").replace("{name}", () => data.name.split(" ")[0])
          : translate("Opening WhatsApp so you can send your enquiry to our team.");
        status.classList.add("ok");
        if (sentToEndpoint) form.reset();
      } catch {
        status.textContent = translate(phoneAvailable && whatsappAvailable
          ? "We could not send your enquiry. Please call or WhatsApp us instead."
          : phoneAvailable
            ? "We could not send your enquiry. Please call the sales team using the number shown."
            : whatsappAvailable
              ? "We could not send your enquiry. Please message us on WhatsApp."
              : unavailableMessage);
        status.classList.add("no");
      } finally {
        submitButton.disabled = false;
      }
    });
  });

  const cookiePanel = first<HTMLElement>("#ck");
  if (cookiePanel) {
    const views = all<HTMLElement>(".cs", cookiePanel);
    const switches = all<HTMLButtonElement>('[role="switch"]', cookiePanel);
    const storageKey = "ms-consent";
    let confirmationMessage = "";

    const showView = (view: string): void => {
      views.forEach((item) => item.classList.toggle("on", item.dataset.v === view));
      cookiePanel.scrollTop = 0;
    };

    const renderCookieConfirmation = (): void => {
      const confirmation = first<HTMLElement>(".dn p", cookiePanel);
      if (confirmation) confirmation.textContent = translate(confirmationMessage);
    };
    onLanguageChange(renderCookieConfirmation);

    const applyConsent = (preferences: ConsentPreferences): void => {
      window.MS._a = preferences.a;
      if (!preferences.a || !config.GA || window.gtag) return;

      const script = document.createElement("script");
      script.async = true;
      script.src = `https://www.googletagmanager.com/gtag/js?id=${config.GA}`;
      document.head.append(script);
      window.dataLayer = window.dataLayer || [];
      window.gtag = (...args: unknown[]): void => {
        window.dataLayer?.push(args);
      };
      window.gtag("js", new Date());
      window.gtag("config", config.GA);
    };

    const finish = (preferences: ConsentPreferences, message: string): void => {
      try {
        localStorage.setItem(storageKey, JSON.stringify(preferences));
      } catch {
        // The site still works if browser storage is unavailable.
      }
      applyConsent(preferences);
      confirmationMessage = message;
      renderCookieConfirmation();
      showView("d");
      window.setTimeout(() => cookiePanel.classList.remove("show"), 2400);
    };

    const setSwitches = (checked: boolean): void => {
      switches.forEach((button) => {
        if (!button.disabled) button.setAttribute("aria-checked", String(checked));
      });
    };

    switches.forEach((button) => {
      button.addEventListener("click", () => {
        button.setAttribute("aria-checked", String(button.getAttribute("aria-checked") !== "true"));
      });
    });

    cookiePanel.addEventListener("click", (event) => {
      if (!(event.target instanceof Element)) return;
      const action = event.target.closest<HTMLElement>("[data-a]")?.dataset.a;
      if (action === "y") {
        setSwitches(true);
        finish({ a: true, m: true }, "All cookies accepted.");
      } else if (action === "n") {
        setSwitches(false);
        finish({ a: false, m: false }, "Only essential cookies kept.");
      } else if (action === "c") {
        showView("c");
      } else if (action === "s") {
        finish(
          {
            a: switches[1]?.getAttribute("aria-checked") === "true",
            m: switches[2]?.getAttribute("aria-checked") === "true",
          },
          "Your choices are saved.",
        );
      }
    });

    let saved: ConsentPreferences | null = null;
    try {
      saved = JSON.parse(localStorage.getItem(storageKey) || "null") as ConsentPreferences | null;
    } catch {
      saved = null;
    }

    if (saved) {
      applyConsent(saved);
    } else {
      const showPanel = (): void => {
        cookiePanel.classList.add("show");
        showView("m");
      };
      const schedulePanel = (): void => {
        window.setTimeout(() => {
          if (window.innerWidth <= 760 && document.body.classList.contains("hero-in")) {
            window.MS._ck = showPanel;
          } else {
            showPanel();
          }
        }, 2400);
      };
      if (document.body.classList.contains("ready")) schedulePanel();
      else window.addEventListener("rdy", schedulePanel, { once: true });
    }
  }

  if ("IntersectionObserver" in window) {
    const hero = first<HTMLElement>(".hero");
    const contact = first<HTMLElement>("#contact");
    const nearby = first<HTMLElement>("#projects");
    const footer = first<HTMLElement>(".ft");
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.target === contact) document.body.classList.toggle("contact-in", entry.isIntersecting);
        if (entry.target === nearby) document.body.classList.toggle("nearby-in", entry.isIntersecting);
        if (entry.target === footer) document.body.classList.toggle("footer-in", entry.isIntersecting);
        if (entry.target !== hero) continue;
        document.body.classList.toggle("hero-in", entry.isIntersecting);
        if (!entry.isIntersecting && window.MS._ck) {
          window.MS._ck();
          window.MS._ck = undefined;
        }
      }
    });
    if (hero) observer.observe(hero);
    if (contact) observer.observe(contact);
    if (nearby) observer.observe(nearby);
    if (footer) observer.observe(footer);
  }
}
