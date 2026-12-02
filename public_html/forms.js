/**
 * Argentina Gateway — Form Handler
 * - Newsletter forms (.nl-form / .ag-newsletter-form) → Supabase table: public.newsletter_subscribers
 * - Contact form (#contact-form) → Supabase table: public.contact_messages
 * Drop-in: include as <script src="forms.js" defer></script> on any page with forms.
 */

(function () {
  'use strict';

  // ── Config ───────────────────────────────────────────────
  // Supabase project "ag-foundation-research".
  // The publishable key is safe to expose in the browser: row-level security
  // only lets it INSERT into tables, never read or change data.
  const SUPABASE_URL = 'https://lhtjrtumabcmhhettwcq.supabase.co';
  const SUPABASE_KEY = 'sb_publishable_g7SQKhVFavES_S7AIPlolQ_SW7ITbn5';
  
  const SUBSCRIBE_ENDPOINT = SUPABASE_URL + '/rest/v1/newsletter_subscribers';
  const CONTACT_ENDPOINT   = SUPABASE_URL + '/rest/v1/contact_messages';

  const CONTACT_EMAIL = 'contact@argentinagateway.org';

  // ── Utilities ─────────────────────────────────────────────
  function qs(sel, ctx) { return (ctx || document).querySelector(sel); }

  function setStatus(el, type, msg) {
    if (!el) return;
    el.textContent = msg;
    el.className   = 'form-status form-status--' + type;
    el.removeAttribute('hidden');
    el.setAttribute('role', 'alert');
    el.setAttribute('aria-live', 'polite');
  }

  function clearStatus(el) {
    if (!el) return;
    el.textContent = '';
    el.setAttribute('hidden', '');
    el.removeAttribute('role');
  }

  function setLoading(btn, loading) {
    if (!btn) return;
    btn.disabled = loading;
    btn.dataset.origText = btn.dataset.origText || btn.textContent;
    btn.textContent = loading ? 'Sending…' : btn.dataset.origText;
  }

  function serialize(form) {
    const data = {};
    new FormData(form).forEach((val, key) => { data[key] = val; });
    return data;
  }

  function clean(v, max) {
    v = (v == null ? '' : String(v)).trim();
    return v ? v.slice(0, max) : null;
  }

  async function sendToSupabase(endpoint, payload) {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'apikey': SUPABASE_KEY,
        'Content-Type': 'application/json',
        'Prefer': 'return=minimal',
      },
      body: JSON.stringify(payload),
    });
    let body = {};
    if (!res.ok) { try { body = await res.json(); } catch (_) {} }
    return { ok: res.ok, status: res.status, body: body };
  }

  // ── Contact form ──────────────────────────────────────────
  const contactForm = qs('#contact-form');
  if (contactForm) {
    // Honeypot anti-spam
    const hp = document.createElement('div');
    hp.style.cssText = 'position:absolute;left:-9999px;width:1px;height:1px;overflow:hidden;';
    hp.innerHTML = '<label for="agf-hp">Leave blank</label><input type="text" id="agf-hp" name="website" tabindex="-1" autocomplete="off">';
    contactForm.appendChild(hp);

    const statusEl = document.createElement('div');
    statusEl.className = 'form-status';
    statusEl.setAttribute('hidden', '');
    contactForm.insertAdjacentElement('afterend', statusEl);

    // Auto-seleccionar interés si viene por parámetro en la URL
    const urlInterest = new URLSearchParams(window.location.search).get('interest');
    if (urlInterest) {
      const sel = qs('#c-interest', contactForm);
      if (sel) {
        const opt = Array.from(sel.options).find(o => o.value === urlInterest);
        if (opt) opt.selected = true;
      }
    }

    contactForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      clearStatus(statusEl);
      
      const data = serialize(contactForm);
      const btn = qs('[type="submit"]', contactForm);

      // Si el bot llena el honeypot, fingimos éxito
      if (data.website) {
        contactForm.style.display = 'none';
        setStatus(statusEl, 'success', '✓ Thank you. We will respond within 48 hours.');
        return;
      }

      setLoading(btn, true);

      const payload = {
        name:        clean(data.name, 100),
        email:       clean(data.email, 254),
        company:     clean(data.company, 200),
        interest:    clean(data.interest, 100),
        message:     clean(data.message, 2000),
        source_page: clean(location.pathname, 300)
      };

      try {
        const { ok, body } = await sendToSupabase(CONTACT_ENDPOINT, payload);
        if (ok) {
          contactForm.style.display = 'none';
          setStatus(statusEl, 'success', '✓ Thank you. We will respond within 48 hours.');
        } else {
          const errMsg = body.message || body.error || 'Something went wrong. Please email ' + CONTACT_EMAIL + ' directly.';
          setStatus(statusEl, 'error', errMsg);
          setLoading(btn, false);
        }
      } catch (err) {
        setStatus(statusEl, 'error', 'Unable to reach the database. Please email ' + CONTACT_EMAIL + ' directly.');
        setLoading(btn, false);
      }
    });
  }

  // ── Newsletter forms (there may be several on the page) ───
  const nlForms = new Set(document.querySelectorAll('.nl-form, .ag-newsletter-form'));
  nlForms.forEach((form) => {
    const hp = document.createElement('div');
    hp.style.cssText = 'position:absolute;left:-9999px;width:1px;height:1px;overflow:hidden;';
    hp.setAttribute('aria-hidden', 'true');
    hp.innerHTML = '<input type="text" name="website" tabindex="-1" autocomplete="off">';
    form.appendChild(hp);

    form.removeAttribute('action');
    form.setAttribute('method', 'post');

    let statusEl = qs('.ag-form-message', form);
    if (!statusEl) {
      statusEl = document.createElement('p');
      statusEl.className = 'nl-status';
      form.insertAdjacentElement('afterend', statusEl);
    }
    statusEl.setAttribute('aria-live', 'polite');

    function showMsg(ok, msg) {
      statusEl.style.cssText = ok
        ? 'color:#1f7a4d;font-size:14px;font-weight:600;margin-top:8px;'
        : 'color:#c0392b;font-size:13px;margin-top:8px;';
      statusEl.textContent = msg;
    }

    function done(msg) {
      Array.from(form.children).forEach((c) => { if (c !== statusEl) c.style.display = 'none'; });
      showMsg(true, msg);
    }

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!form.checkValidity()) { form.reportValidity(); return; }

      const data = serialize(form);
      const btn = qs('button[type="submit"], button', form);

      if (data.website) { done('✓ Subscribed. Thank you.'); return; }

      setLoading(btn, true);
      statusEl.textContent = '';

      const payload = {
        email:       clean(data.email, 254),
        first_name:  clean(data.firstName, 100),
        country:     clean(data.country, 80),
        company:     clean(data.company, 200),
        consent:     !!data.consent,
        source_page: clean(location.pathname, 300),
        language:    clean(document.documentElement.lang || 'en', 10),
      };

      try {
        const { ok, status, body } = await sendToSupabase(SUBSCRIBE_ENDPOINT, payload);

        if (ok) {
          done('✓ Subscribed. You will receive the next AG Outlook™ edition by email.');
        } else if (status === 409 || body.code === '23505') {
          done('✓ This email is already subscribed to AG Outlook™.');
        } else if (body.code === '23514') {
          showMsg(false, 'Please check your email address and try again.');
          setLoading(btn, false);
        } else {
          showMsg(false, 'Subscription failed. Please email ' + CONTACT_EMAIL + '.');
          setLoading(btn, false);
        }
      } catch (err) {
        showMsg(false, 'Unable to reach the server. Please email ' + CONTACT_EMAIL + '.');
        setLoading(btn, false);
      }
    });
  });

})();
