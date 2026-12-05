import { type SheetLanguage } from "@lexio/shared";
import { useCallback, useEffect, useState } from "react";

const VOICE_ORDER: Record<SheetLanguage, readonly string[]> = {
  es: ["es-es", "es-mx", "es"],
  pt: ["pt-br", "pt-pt", "pt"],
  it: ["it-it", "it"],
  fr: ["fr-fr", "fr"],
  en: ["en-us", "en-gb", "en"],
};

const FALLBACK_LANG: Record<SheetLanguage, string> = {
  es: "es-ES",
  pt: "pt-BR",
  it: "it-IT",
  fr: "fr-FR",
  en: "en-US",
};

function pickVoice(voices: SpeechSynthesisVoice[], language: SheetLanguage): SpeechSynthesisVoice | undefined {
  const order = VOICE_ORDER[language];
  for (const wanted of order) {
    const exact = voices.find((voice) => voice.lang.toLowerCase() === wanted);
    if (exact) return exact;
  }
  for (const wanted of order) {
    const prefix = voices.find((voice) => voice.lang.toLowerCase().startsWith(wanted));
    if (prefix) return prefix;
  }
  return undefined;
}

export function useSheetSpeech() {
  const [supported, setSupported] = useState(false);

  useEffect(() => {
    if (!("speechSynthesis" in window)) return;
    const synth = window.speechSynthesis;
    const mark = () => setSupported(true);
    mark();
    synth.addEventListener("voiceschanged", mark);
    return () => synth.removeEventListener("voiceschanged", mark);
  }, []);

  const speak = useCallback((text: string, language: SheetLanguage) => {
    if (!("speechSynthesis" in window)) return;
    const synth = window.speechSynthesis;
    const utterance = new SpeechSynthesisUtterance(text);
    const voice = pickVoice(synth.getVoices(), language);
    if (voice) {
      utterance.voice = voice;
      utterance.lang = voice.lang;
    } else {
      utterance.lang = FALLBACK_LANG[language];
    }
    utterance.rate = 0.92;
    synth.cancel();
    synth.speak(utterance);
  }, []);

  const stop = useCallback(() => {
    if (!("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
  }, []);

  return { speak, stop, supported };
}
