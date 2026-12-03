import { highlightReading, readingUnits, type ReadingUnit } from './reading-text';

export type ReadAloudState = 'idle' | 'playing' | 'paused';
export type ReadAloudNotice = 'missingVoice' | 'speechError' | 'finished';

export const languageCode = (lang: string) => lang.toLowerCase().split(/[-_]/)[0];

let activeController: { stop: (notice?: ReadAloudNotice) => void } | undefined;

function shouldReduceMotion(): boolean {
  return (
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ||
    document.documentElement.hasAttribute('data-a11y-motion')
  );
}

function keepVisible(range: Range) {
  const el = range.startContainer.nodeType === Node.ELEMENT_NODE
    ? (range.startContainer as HTMLElement)
    : range.startContainer.parentElement;
  if (!el) return;
  const rect = range.getBoundingClientRect();
  if (!rect.width && !rect.height) return;
  if (rect.top < 72 || rect.bottom > window.innerHeight - 96) {
    el.scrollIntoView({ block: 'center', behavior: shouldReduceMotion() ? 'auto' : 'smooth' });
  }
}

export function createReadAloud(
  speech: SpeechSynthesis,
  options: {
    blocks: () => HTMLElement[];
    voice: (lang: string) => SpeechSynthesisVoice | undefined;
    rate: () => number;
    render: (state: ReadAloudState, notice?: ReadAloudNotice, progress?: { index: number; total: number }) => void;
  },
) {
  let state: ReadAloudState = 'idle';
  let units: ReadingUnit[] = [];
  let index = 0;
  let current: SpeechSynthesisUtterance | undefined;

  const controller = {
    stop(notice?: ReadAloudNotice) {
      const wasActive = state !== 'idle';
      current = undefined;
      state = 'idle';
      units = [];
      index = 0;
      if (activeController === controller) activeController = undefined;
      if (wasActive) speech.cancel();
      highlightReading();
      options.render(state, notice);
    },
    playUnits(nextUnits: ReadingUnit[], startIndex = 0) {
      if (!nextUnits.length) {
        controller.stop();
        return;
      }
      if (activeController && activeController !== controller) {
        activeController.stop();
      }
      activeController = controller;
      speech.cancel();
      units = nextUnits;
      index = Math.max(0, Math.min(startIndex, nextUnits.length - 1));
      state = 'playing';
      if (speech.paused) speech.resume();
      options.render(state, undefined, { index, total: units.length });
      speakCurrent();
    },
    toggle() {
      if (state === 'playing') {
        state = 'paused';
        speech.pause();
        options.render(state, undefined, { index, total: units.length });
      } else if (state === 'paused') {
        state = 'playing';
        speech.resume();
        options.render(state, undefined, { index, total: units.length });
        if (!current) speakCurrent();
      } else {
        const nextUnits = readingUnits(options.blocks());
        controller.playUnits(nextUnits, 0);
      }
    },
    prev() {
      if (!units.length) return;
      index = Math.max(0, index - 1);
      if (state === 'paused') state = 'playing';
      speech.cancel();
      speakCurrent();
    },
    next() {
      if (!units.length) return;
      if (index + 1 >= units.length) {
        controller.stop('finished');
        return;
      }
      index += 1;
      if (state === 'paused') state = 'playing';
      speech.cancel();
      speakCurrent();
    },
    getState: () => state,
  };

  function speakCurrent() {
    const unit = units[index];
    if (!unit) {
      controller.stop('finished');
      return;
    }
    const voice = options.voice(unit.lang);
    if (!voice) {
      controller.stop('missingVoice');
      return;
    }

    const utterance = new SpeechSynthesisUtterance(unit.text);
    current = utterance;
    utterance.voice = voice;
    utterance.lang = voice.lang;
    utterance.rate = options.rate();

    utterance.onstart = () => {
      if (current !== utterance) return;
      highlightReading(unit.range);
      keepVisible(unit.range);
      options.render(state, undefined, { index, total: units.length });
    };

    utterance.onboundary = (event) => {
      if (current !== utterance || event.name !== 'word') return;
      const word = unit.wordRange(event.charIndex, event.charLength);
      highlightReading(unit.range, word);
    };

    utterance.onend = () => {
      if (current !== utterance) return;
      current = undefined;
      index += 1;
      if (state === 'playing') speakCurrent();
    };

    utterance.onerror = (event) => {
      if (current !== utterance) return;
      if (event.error === 'interrupted' || event.error === 'canceled') return;
      controller.stop('speechError');
    };

    speech.speak(utterance);
  }

  return controller;
}
