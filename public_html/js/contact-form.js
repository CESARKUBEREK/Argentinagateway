(function () {
  "use strict";

  console.log("[AG Contact Form] script loaded");

  const API_URL = "https://sheetdb.io/api/v1/alm8raz7crvtl";

  function init() {
    console.log("[AG Contact Form] init running, readyState =", document.readyState);

    const form = document.getElementById("agContactForm");
    if (!form) {
      console.error("[AG Contact Form] ERROR: #agContactForm not found in DOM at init time.");
      return;
    }
    console.log("[AG Contact Form] form found:", form);

    const button = document.getElementById("agContactSubmit");
    const message = document.getElementById("agContactMessage");

    if (!button) console.error("[AG Contact Form] ERROR: #agContactSubmit not found.");
    if (!message) console.error("[AG Contact Form] ERROR: #agContactMessage not found.");
    if (!button || !message) return;

    form.addEventListener("submit", async function (event) {
      event.preventDefault();
      console.log("[AG Contact Form] submit event fired");

      if (!form.checkValidity()) {
        console.warn("[AG Contact Form] native validation failed, showing browser prompts");
        form.reportValidity();
        return;
      }

      // Honeypot: renamed away from "website"/"url" (autofill magnets),
      // and we log its value so a false trigger is never silent again.
      const honeypot = document.getElementById("ag-hp-field");
      if (honeypot) {
        console.log("[AG Contact Form] honeypot value:", JSON.stringify(honeypot.value));
        if (honeypot.value.trim() !== "") {
          console.warn("[AG Contact Form] honeypot triggered — submission blocked. If this is a real user, check autofill.");
          return;
        }
      } else {
        console.warn("[AG Contact Form] honeypot field not found (continuing anyway)");
      }

      button.disabled = true;
      button.textContent = "Sending...";
      message.className = "ag-contact-message";
      message.textContent = "";

      const getVal = (id) => {
        const el = document.getElementById(id);
        if (!el) {
          console.error("[AG Contact Form] ERROR: field #" + id + " not found.");
          return "";
        }
        return el.type === "checkbox" ? el.checked : el.value.trim();
      };

      const firstName = getVal("ag-first-name");
      const email = getVal("ag-email");
      const country = getVal("ag-country");
      const company = getVal("ag-company");
      const interest = getVal("ag-interest");
      const userMessage = getVal("ag-message");
      const consent = getVal("ag-consent");

      const payload = {
        data: {
          "Timestamp": new Date().toISOString(),
          "First Name": firstName,
          "Business Email": email,
          "Country": country,
          "Company / Organization": company,
          "Interest": interest,
          "Message": userMessage,
          "Consent": consent ? "Yes" : "No",
          "Source": "Argentina Gateway Contact Form"
        }
      };

      console.log("[AG Contact Form] sending payload:", payload);

      try {
        const response = await fetch(API_URL, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Accept": "application/json"
          },
          body: JSON.stringify(payload)
        });

        const responseText = await response.text();
        console.log("[AG Contact Form] SheetDB HTTP status:", response.status);
        console.log("[AG Contact Form] SheetDB response body:", responseText);

        if (!response.ok) {
          throw new Error("SheetDB returned HTTP " + response.status + ": " + responseText);
        }

        message.className = "ag-contact-message success";
        message.textContent = "Thank you. Your message has been received. We will be in touch shortly.";
        form.reset();

      } catch (error) {
        console.error("[AG Contact Form] submission error:", error);
        message.className = "ag-contact-message error";
        message.textContent = "We were unable to send your message. Please try again or contact us directly.";
      } finally {
        button.disabled = false;
        button.textContent = "Send Message";
      }
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    // DOM already parsed (can happen with `defer` if script runs late) — run immediately.
    init();
  }

})();