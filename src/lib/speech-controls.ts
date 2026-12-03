import type { accessibilityCopy } from '../i18n/accessibility';
import { createReadAloud, languageCode } from './read-aloud';

export function deviceVoices(speech: SpeechSynthesis, select: HTMLSelectElement, languages: Set<string>) {
  let voices: SpeechSynthesisVoice[] = [];
  const storageKey = 'waraq-voices';

  function readPreferred(): Record<string, string> {
    try {
      return JSON.parse(localStorage.getItem(storageKey) || '{}');
    } catch {
      return {};
    }
  }

  function savePreferred(langCode: string, uri: string) {
    try {
      const current = readPreferred();
      if (uri) current[langCode] = uri;
      else delete current[langCode];
      localStorage.setItem(storageKey, JSON.stringify(current));
    } catch {
      /* Preference storage is optional. */
    }
  }

  function refresh() {
    const selected = select.value;
    const all = speech.getVoices();
    // Prefer local voices, but include network voices when a language (e.g. Arabic) has none locally.
    const byLang = new Map<string, SpeechSynthesisVoice[]>();
    for (const v of all) {
      const code = languageCode(v.lang);
      if (!languages.has(code)) continue;
      const list = byLang.get(code) ?? [];
      list.push(v);
      byLang.set(code, list);
    }
    voices = [...byLang.values()].flatMap((list) => {
      const locals = list.filter((v) => v.localService);
      return locals.length ? locals : list;
    });

    const options = voices.map((voice) => {
      const option = new Option(`${voice.name} (${voice.lang})`, voice.voiceURI);
      option.lang = voice.lang;
      return option;
    });
    select.options.length = 1;
    select.append(...options);
    if (voices.some(({ voiceURI }) => voiceURI === selected)) {
      select.value = selected;
    } else {
      const pageLang = languageCode(document.documentElement.lang || 'en');
      const saved = readPreferred()[pageLang];
      if (saved && voices.some(({ voiceURI }) => voiceURI === saved)) {
        select.value = saved;
      }
    }
  }

  select.addEventListener('change', () => {
    const chosen = voices.find(({ voiceURI }) => voiceURI === select.value);
    const code = chosen ? languageCode(chosen.lang) : languageCode(document.documentElement.lang || 'en');
    savePreferred(code, select.value);
  });

  speech.addEventListener('voiceschanged', refresh);
  refresh();

  return {
    refresh,
    match(lang: string) {
      const code = languageCode(lang);
      const matching = voices.filter((voice) => languageCode(voice.lang) === code);
      const savedUri = readPreferred()[code];
      return (
        matching.find(({ voiceURI }) => voiceURI === select.value) ??
        (savedUri ? matching.find(({ voiceURI }) => voiceURI === savedUri) : undefined) ??
        matching.find((voice) => voice.lang.toLowerCase() === lang.toLowerCase()) ??
        matching.find((voice) => voice.default) ??
        matching[0]
      );
    },
  };
}

export function mountSpeechControls(panel: HTMLDetailsElement, page: HTMLElement, copy: ReturnType<typeof accessibilityCopy>) {
  const status = panel.querySelector<HTMLElement>('[data-speech-status]')!;
  if (!('speechSynthesis' in window) || typeof SpeechSynthesisUtterance !== 'function') {
    status.textContent = copy.unavailable;
    return;
  }
  const blocks = [...page.querySelectorAll<HTMLElement>('[data-speak]')];
  const languages = new Set(
    blocks
      .flatMap((block) => [
        block.closest<HTMLElement>('[lang]')?.lang ?? document.documentElement.lang,
        ...Array.from(block.querySelectorAll<HTMLElement>('[lang]'), (element) => element.lang),
      ])
      .map(languageCode),
  );
  const voice = panel.querySelector<HTMLSelectElement>('#speech-voice')!;
  const speed = panel.querySelector<HTMLSelectElement>('#speech-speed')!;
  const toggle = panel.querySelector<HTMLButtonElement>('[data-speech-toggle]')!;
  const stop = panel.querySelector<HTMLButtonElement>('[data-speech-stop]')!;
  const speech = window.speechSynthesis;
  const device = deviceVoices(speech, voice, languages);
  const playback = createReadAloud(speech, {
    blocks: () => blocks,
    voice: device.match,
    rate: () => Number(speed.value),
    render(state, notice) {
      toggle.textContent = copy[state === 'playing' ? 'pause' : state === 'paused' ? 'resume' : 'play'];
      stop.setAttribute('aria-disabled', String(state === 'idle'));
      status.textContent = notice ? copy[notice] : '';
    },
  });
  toggle.addEventListener('click', () => {
    device.refresh();
    playback.toggle();
  });
  stop.addEventListener('click', () => {
    if (stop.getAttribute('aria-disabled') !== 'true') playback.stop();
  });
  panel.addEventListener('toggle', () => {
    if (!panel.open) playback.stop();
  });
  window.addEventListener('pagehide', () => playback.stop());
  toggle.parentElement!.hidden = false;
  panel.querySelector<HTMLElement>('[data-speech-options]')!.hidden = false;
}
