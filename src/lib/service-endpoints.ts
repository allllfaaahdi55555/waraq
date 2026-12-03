import type { Service } from '../i18n/services';

export function serviceEndpoint(service: Service) {
  const endpoint = (service === 'feedback' ? import.meta.env.PUBLIC_FEEDBACK_FORM_ENDPOINT : import.meta.env.PUBLIC_LIBRARIAN_FORM_ENDPOINT)?.trim();
  return endpoint && /^https:\/\/formspree\.io\/f\/[a-z0-9]+\/?$/i.test(endpoint) ? endpoint : undefined;
}
