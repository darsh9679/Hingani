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
  const onlyDigits = (value: string): string => value.replace(/\D/g, "");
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

  if (/^0+$/.test(onlyDigits(config.PHONE).replace(/^91/, ""))) {
    console.warn("Milton Solar: set real PHONE and WA details and connect an enquiry ENDPOINT in the site configuration.");
  }

  all<HTMLAnchorElement>('a[href^="tel:"]').forEach((link) => {
    link.href = `tel:${config.PHONE}`;
    if (/^\+?\d/.test(link.textContent?.trim() || "")) link.textContent = config.PHONE_LABEL;
  });
  all<HTMLAnchorElement>("[data-wa]").forEach((link) => {
    link.href = `https://wa.me/${config.WA}?text=${encodeURIComponent(config.MSG)}`;
  });

  const rera = first<HTMLElement>("#rera");
  if (rera && config.RERA) rera.textContent = `MahaRERA Reg. No. ${config.RERA}`;

  const enquiryDialog = first<HTMLDialogElement>("#enq-md");
  const privacyDialog = first<HTMLDialogElement>("#priv");
  [enquiryDialog, privacyDialog].forEach((dialog) => {
    dialog?.addEventListener("click", (event) => {
      if (event.target === dialog) dialog.close();
    });
  });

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
    const form = first<HTMLFormElement>("form.ct-form", enquiryDialog);
    if (!form) return;

    const intent = enquiryTrigger.dataset.enq || "enquiry";
    const normalizedIntent = intent.toLowerCase();
    form.dataset.intent = intent;

    const interest = formField<HTMLSelectElement>(form, "interest");
    if (interest) {
      if (normalizedIntent.includes("ews")) interest.value = "EWS row home";
      else if (normalizedIntent.includes("lig")) interest.value = "LIG apartment (G+3)";
      else if (normalizedIntent.includes("bungalow")) interest.value = "Bungalow";
      else if (normalizedIntent.includes("amenities")) interest.value = "Amenities / general enquiry";
    }

    const status = first<HTMLElement>(".ct-note", form);
    if (status) status.textContent = "";
    enquiryDialog.showModal();
    window.setTimeout(() => formField<HTMLInputElement>(form, "name")?.focus(), 60);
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
    if (error) error.textContent = valid ? "" : messages[field.name] || "";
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
      "New enquiry: Hingani township",
      `Name: ${data.name}`,
      `Mobile: ${data.phone}`,
      data.interest && `Interested in: ${data.interest}`,
    ]
      .filter(Boolean)
      .join("\n");
    const url = `https://wa.me/${config.WA}?text=${encodeURIComponent(message)}`;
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
        status.textContent = "Please fix the highlighted fields.";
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
          ? `Thank you, ${data.name.split(" ")[0]}. We have your enquiry and will contact you shortly.`
          : "Opening WhatsApp so you can send your enquiry to our team.";
        status.classList.add("ok");
        if (sentToEndpoint) form.reset();
      } catch {
        status.textContent = "We could not send your enquiry. Please call or WhatsApp us instead.";
        status.classList.add("no");
      } finally {
        submitButton.disabled = false;
      }
    });
  });

  const cookiePanel = first<HTMLElement>("#ck");
  if (cookiePanel) {
    const content = first<HTMLElement>(".cb", cookiePanel);
    const views = all<HTMLElement>(".cs", cookiePanel);
    const switches = all<HTMLButtonElement>('[role="switch"]', cookiePanel);
    const storageKey = "ms-consent";

    const showView = (view: string): void => {
      views.forEach((item) => item.classList.toggle("on", item.dataset.v === view));
      const activeView = first<HTMLElement>(".cs.on", cookiePanel);
      if (content && activeView) content.style.height = `${activeView.scrollHeight}px`;
    };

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
      const confirmation = first<HTMLElement>(".dn p", cookiePanel);
      if (confirmation) confirmation.textContent = message;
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

  const hero = first<HTMLElement>(".hero");
  if (hero && "IntersectionObserver" in window) {
    new IntersectionObserver(
      ([entry]) => {
        document.body.classList.toggle("hero-in", Boolean(entry?.isIntersecting && entry.intersectionRatio > 0.45));
        if (!document.body.classList.contains("hero-in") && window.MS._ck) {
          window.MS._ck();
          window.MS._ck = undefined;
        }
      },
      { threshold: [0, 0.45, 1] },
    ).observe(hero);
  }
}
