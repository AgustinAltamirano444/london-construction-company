/**
 * Project enquiry form.
 *
 * Sends JSON to VITE_FORM_ENDPOINT when one is configured. Without it the form runs in
 * preview mode: it validates everything, says plainly that nothing was sent through the
 * website, and offers to send the same enquiry by WhatsApp instead (a real, working route).
 */
const ENDPOINT = (import.meta.env.VITE_FORM_ENDPOINT ?? '').trim();
const WHATSAPP = 'https://wa.me/447902010974';
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const MAX = 3000;
const NAMES = ['name', 'email', 'phone', 'projectType', 'message'] as const;
type Name = (typeof NAMES)[number];
type Field = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;

/** UK numbers: 0XXXXXXXXXX (10–11 digits) or +44 / 0044 followed by 9–10 digits. International numbers with + are accepted too. */
function validPhone(value: string): boolean {
  const v = value.replace(/[\s().-]/g, '');
  if (/^(\+44|0044)\d{9,10}$/.test(v)) return true;
  if (/^0\d{9,10}$/.test(v)) return true;
  return /^\+\d{8,15}$/.test(v);
}

function validate(form: HTMLFormElement, name: Name): string {
  const value = ((form.elements.namedItem(name) as Field | null)?.value ?? '').trim();
  switch (name) {
    case 'name':
      if (!value) return 'Please enter your full name.';
      return value.length >= 2 && /\p{L}/u.test(value) ? '' : 'Please enter a valid name.';
    case 'email':
      if (!value) return 'Please enter your email address.';
      return EMAIL.test(value) ? '' : 'Please enter a valid email address, for example name@example.co.uk.';
    case 'phone':
      if (!value) return 'Please enter a phone number so we can call you back.';
      return validPhone(value) ? '' : 'Please enter a valid UK phone number, for example 07700 900123.';
    case 'projectType':
      return value ? '' : 'Please choose the type of project.';
    case 'message':
      if (!value) return 'Please tell us a little about your project.';
      return value.length >= 20 ? '' : `A few more details help us prepare (at least 20 characters, ${20 - value.length} to go).`;
  }
}

export function initForm() {
  const form = document.querySelector<HTMLFormElement>('[data-form]')!;
  const status = form.querySelector<HTMLElement>('[data-status]')!;
  const submit = form.querySelector<HTMLButtonElement>('[data-submit]')!;
  const counter = form.querySelector<HTMLElement>('[data-count]')!;
  const message = form.querySelector<HTMLTextAreaElement>('[name="message"]')!;
  const touched = new Set<string>();

  form.querySelector('[data-form-mode]')!.innerHTML = ENDPOINT
    ? 'All fields are required. We’ll be in touch to arrange a conversation about your project.'
    : 'All fields are required. <strong>Preview:</strong> the form is not yet connected to an inbox, so on submit you can send your enquiry by WhatsApp instead.';

  const wrapOf = (name: string) => (form.elements.namedItem(name) as HTMLElement).closest<HTMLElement>('.field')!;
  const show = (name: Name) => {
    const msg = validate(form, name);
    const wrap = wrapOf(name);
    wrap.classList.toggle('has-error', !!msg);
    wrap.querySelector('input, select, textarea')!.setAttribute('aria-invalid', String(!!msg));
    wrap.querySelector('.field__error')!.textContent = msg;
    return !msg;
  };
  const updateCount = () => (counter.textContent = `${message.value.length} / ${MAX}`);

  const setStatus = (kind: 'ok' | 'error' | 'preview', title: string, body: string, action?: HTMLElement) => {
    status.hidden = false;
    status.className = `form__status${kind === 'ok' ? '' : ` is-${kind}`}`;
    const p = document.createElement('p');
    p.textContent = body;
    status.replaceChildren(Object.assign(document.createElement('strong'), { textContent: title }), p, ...(action ? [action] : []));
    status.focus({ preventScroll: true });
    status.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  };

  form.querySelectorAll<Field>('input:not([name="website"]), select, textarea').forEach((field) => {
    const name = field.name as Name;
    field.addEventListener('blur', () => {
      if (field.value.trim() || touched.has(name)) { touched.add(name); show(name); }
    });
    field.addEventListener('input', () => {
      if (touched.has(name)) show(name);
      if (field === message) updateCount();
    });
    field.addEventListener('change', () => {
      if (field instanceof HTMLSelectElement) { touched.add(name); show(name); }
    });
  });

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    status.hidden = true;
    NAMES.forEach((n) => touched.add(n));
    const invalid = NAMES.filter((n) => !show(n));
    if (invalid.length) {
      setStatus('error', 'Please check the highlighted fields.', `${invalid.length === 1 ? 'One field needs' : `${invalid.length} fields need`} your attention.`);
      wrapOf(invalid[0]).querySelector<HTMLElement>('input, select, textarea')?.focus();
      return;
    }

    const data = Object.fromEntries(new FormData(form)) as Record<string, string>;
    if (data.website) return; // honeypot: bots fill it in, people never see it
    const payload = {
      name: data.name.trim(),
      email: data.email.trim(),
      phone: data.phone.trim(),
      projectType: data.projectType,
      message: data.message.trim(),
    };

    if (!ENDPOINT) {
      const text = [
        `Hello, I’d like to discuss a project.`,
        `Name: ${payload.name}`,
        `Email: ${payload.email}`,
        `Phone: ${payload.phone}`,
        `Project type: ${payload.projectType}`,
        '',
        payload.message,
      ].join('\n');
      const wa = Object.assign(document.createElement('a'), {
        className: 'btn btn--dark btn--sm',
        href: `${WHATSAPP}?text=${encodeURIComponent(text)}`,
        target: '_blank',
        rel: 'noopener',
        textContent: 'Send by WhatsApp',
      });
      setStatus('preview', 'Your details look good, but nothing has been sent yet.', 'This website preview isn’t connected to an inbox yet. Tap below to send the same enquiry straight to our WhatsApp, or call 07902 010974.', wa);
      return;
    }

    submit.classList.add('is-loading');
    submit.disabled = true;
    try {
      const controller = new AbortController();
      const timer = window.setTimeout(() => controller.abort(), 20000);
      const res = await fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });
      window.clearTimeout(timer);
      if (!res.ok) throw new Error(String(res.status));
      form.reset();
      touched.clear();
      updateCount();
      setStatus('ok', 'Thank you, your enquiry has been sent.', 'We’ll review your project details and be in touch to arrange a conversation.');
    } catch {
      setStatus('error', 'Sorry, your enquiry could not be sent.', 'Please try again, call 07902 010974 or message us on WhatsApp. Your details are still in the form.');
    } finally {
      submit.classList.remove('is-loading');
      submit.disabled = false;
    }
  });

  return {
    /** Selects a project type (when it matches an option) and brings the form into view. */
    prefill(projectType?: string, note?: string) {
      const select = form.querySelector<HTMLSelectElement>('[name="projectType"]')!;
      if (projectType && [...select.options].some((o) => o.value === projectType)) {
        select.value = projectType;
        if (touched.has('projectType')) show('projectType');
      }
      if (note && !message.value.trim()) { message.value = note; updateCount(); }
      document.getElementById('contact')!.scrollIntoView({ behavior: 'smooth', block: 'start' });
      window.setTimeout(() => form.querySelector<HTMLInputElement>('[name="name"]')?.focus({ preventScroll: true }), 900);
    },
  };
}
