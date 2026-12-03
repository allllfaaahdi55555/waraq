import { serviceCopy } from '../i18n/services';

type Copy = ReturnType<typeof serviceCopy>;
type Field = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;
type Result = 'sent' | 'error' | 'uncertain';

function validate(field: Field, copy: Copy) {
  const error = document.getElementById(`${field.id}-error`);
  if (!error) return true;
  let message = '';
  if (!field.disabled) {
    field.value = field.value.trim();
    if (field.required && !field.value) message = copy.required;
    else if (field.type === 'email' && field.validity.typeMismatch) message = copy.invalidEmail;
    else if (field.type === 'url' && field.value && (field.validity.typeMismatch || !/^https?:\/\//i.test(field.value))) message = copy.invalidUrl;
    else if (!field.validity.valid) message = copy.invalid;
  }
  error.textContent = message;
  error.hidden = !message;
  if (message) {
    field.setAttribute('aria-invalid', 'true');
    field.setAttribute('aria-describedby', error.id);
  } else {
    field.removeAttribute('aria-invalid');
    field.removeAttribute('aria-describedby');
  }
  return !message;
}

function mountTopics(form: HTMLFormElement, copy: Copy) {
  const category = form.querySelector<HTMLSelectElement>('#service-category')!;
  const resource = form.querySelector<HTMLSelectElement>('#service-resource');
  const label = form.querySelector('[data-service-message-label]')!;
  const conditional = form.querySelectorAll<HTMLElement>('[data-topics]');
  const labels: Record<string, string> = {
    suggest: copy.suggestDetails, incorrect: copy.incorrectDetails, broken: copy.brokenDetails, improvement: copy.improvementDetails,
  };
  function update() {
    for (const group of conditional) {
      group.hidden = !group.dataset.topics!.split(' ').includes(category.value);
      const input = group.querySelector<Field>('input, select')!;
      input.disabled = group.hidden;
      if (input.disabled) validate(input, copy);
    }
    label.textContent = labels[category.value] ?? (resource ? copy.message : copy.question);
  }
  if (resource) {
    const params = new URLSearchParams(location.search);
    const id = params.get('resource');
    if (id && [...resource.options].some((option) => option.value === id)) {
      resource.value = id;
      category.value = params.get('category') === 'broken' ? 'broken' : 'incorrect';
    }
  }
  category.addEventListener('change', update);
  update();
  return update;
}

async function send(endpoint: string, body: FormData): Promise<Result> {
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 20000);
  try {
    const response = await fetch(endpoint, {
      method: 'POST', body, headers: { Accept: 'application/json' }, signal: controller.signal,
      credentials: 'omit', redirect: 'error', referrerPolicy: 'strict-origin',
    });
    if (!response.ok) return response.status >= 500 ? 'uncertain' : 'error';
    const result: unknown = await response.json();
    if (!result || typeof result !== 'object') return 'uncertain';
    if ('errors' in result || 'error' in result) return 'error';
    if (('next' in result && typeof result.next === 'string' && result.next) || ('ok' in result && result.ok === true)) return 'sent';
    return 'uncertain';
  } catch { return 'uncertain'; }
  finally { window.clearTimeout(timeout); }
}

export function mountLibraryService(form: HTMLFormElement) {
  const copy = serviceCopy(document.documentElement.lang === 'ar' ? 'ar' : 'en');
  const updateTopics = mountTopics(form, copy);
  const fields = form.querySelector<HTMLFieldSetElement>('fieldset')!;
  const submit = form.querySelector<HTMLButtonElement>('button[type="submit"]')!;
  const again = form.querySelector<HTMLButtonElement>('[data-service-again]')!;
  const status = form.querySelector<HTMLElement>('[data-service-status]')!;
  let state: 'idle' | 'sending' | 'sent' = 'idle';
  const setAvailability = () => {
    fields.disabled = state !== 'idle';
    submit.setAttribute('aria-disabled', String(state !== 'idle'));
    submit.hidden = state === 'sent';
    again.hidden = state !== 'sent';
  };
  form.addEventListener('change', (event) => {
    const target = event.target as Field;
    if (target.hasAttribute('aria-invalid')) validate(target, copy);
  });
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (state !== 'idle') return;
    const invalid = [...fields.querySelectorAll<Field>('input, textarea, select')].filter((field) => !validate(field, copy));
    if (invalid.length) { status.textContent = copy.fix; invalid[0].focus(); return; }
    const body = new FormData(form);
    if (body.get('_gotcha')) { status.textContent = copy.error; return; }
    state = 'sending';
    setAvailability();
    status.textContent = copy.sending;
    const result = await send(form.action, body);
    const moveFocus = document.activeElement === submit || document.activeElement === document.body;
    state = result === 'sent' ? 'sent' : 'idle';
    if (state === 'sent') { form.reset(); updateTopics(); }
    setAvailability();
    status.textContent = copy[result];
    if (state === 'sent' && moveFocus) again.focus();
  });
  again.addEventListener('click', () => {
    state = 'idle';
    setAvailability();
    status.textContent = '';
    form.querySelector<HTMLSelectElement>('#service-category')!.focus();
  });
  form.hidden = false;
}
