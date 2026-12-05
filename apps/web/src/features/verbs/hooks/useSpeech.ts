import { useCallback, useEffect, useState } from "react";

function pickSpanishVoice(voices: SpeechSynthesisVoice[]): SpeechSynthesisVoice | undefined {
  return (
    voices.find((voice) => voice.lang.toLowerCase() === "es-es") ??
    voices.find((voice) => voice.lang.toLowerCase() === "es-mx") ??
    voices.find((voice) => voice.lang.toLowerCase().startsWith("es-es")) ??
    voices.find((voice) => voice.lang.toLowerCase().startsWith("es-mx")) ??
    voices.find((voice) => voice.lang.toLowerCase().startsWith("es"))
  );
}

export function useSpanishSpeech() {
  const [supported, setSupported] = useState(false);

  useEffect(() => {
    if (!("speechSynthesis" in window)) return;
    const synth = window.speechSynthesis;
    const mark = () => setSupported(true);
    mark();
    synth.addEventListener("voiceschanged", mark);
    return () => synth.removeEventListener("voiceschanged", mark);
  }, []);

  const speak = useCallback((text: string) => {
    if (!("speechSynthesis" in window)) return;
    const synth = window.speechSynthesis;
    const utterance = new SpeechSynthesisUtterance(text);
    const voice = pickSpanishVoice(synth.getVoices());
    if (voice) {
      utterance.voice = voice;
      utterance.lang = voice.lang;
    } else {
      utterance.lang = "es-ES";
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
