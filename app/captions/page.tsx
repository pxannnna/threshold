"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const MIN_FONT_SIZE = 32;
const MAX_FONT_SIZE = 72;
const FONT_STEP = 4;

export default function CaptionsPage() {
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [fontSize, setFontSize] = useState(40);
  const [error, setError] = useState<string | null>(null);
  const recognitionRef = useRef<SpeechRecognition | null>(null);

  const startListening = useCallback(() => {
    setError(null);
    const SpeechRecognitionAPI =
      (window as unknown as { SpeechRecognition?: typeof SpeechRecognition })
        .SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: typeof SpeechRecognition })
        .webkitSpeechRecognition;
    if (!SpeechRecognitionAPI) {
      setError("Speech recognition is not supported in this browser. Try Chrome.");
      return;
    }
    const recognition = new SpeechRecognitionAPI() as SpeechRecognition;
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = "en-GB";
    recognition.onresult = (event: SpeechRecognitionEvent) => {
      let interim = "";
      let final = "";
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i];
        const text = result[0].transcript;
        if (result.isFinal) {
          final += text;
        } else {
          interim += text;
        }
      }
      setTranscript((prev) => prev + final + (interim ? ` ${interim}` : ""));
    };
    recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
      if (event.error === "not-allowed") {
        setError("Microphone access was denied.");
        setListening(false);
      } else if (event.error !== "aborted") {
        setError(`Speech error: ${event.error}`);
      }
    };
    recognition.onend = () => {
      if (listening) {
        try {
          recognition.start();
        } catch {
          setListening(false);
        }
      }
    };
    try {
      recognition.start();
      recognitionRef.current = recognition;
      setListening(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not start microphone");
    }
  }, [listening]);

  const stopListening = useCallback(() => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      recognitionRef.current = null;
    }
    setListening(false);
  }, []);

  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.abort();
      }
    };
  }, []);

  return (
    <div className="captions-page min-h-screen px-4 py-8">
      <div className="mx-auto max-w-4xl">
        <h1 className="text-xl font-semibold text-white">Live captions</h1>
        <p className="mt-1 text-sm text-[#a1a1aa]">
          Uses your browser&apos;s speech-to-text. Works best in Chrome.
        </p>

        <div className="mt-6 flex flex-wrap items-center gap-4">
          <button
            onClick={listening ? stopListening : startListening}
            className={`rounded-lg px-4 py-2 text-sm font-medium ${
              listening
                ? "bg-[#8b2635] text-white hover:bg-[#6b1e2a]"
                : "bg-white text-[#0f0f0f] hover:bg-[#e5e5e5]"
            }`}
          >
            {listening ? "Stop microphone" : "Start microphone"}
          </button>
          <div className="flex items-center gap-2">
            <span className="text-sm text-[#a1a1aa]">Font size:</span>
            <button
              onClick={() => setFontSize((s) => Math.max(MIN_FONT_SIZE, s - FONT_STEP))}
              className="rounded bg-[#262626] px-3 py-1 text-white hover:bg-[#404040]"
            >
              −
            </button>
            <span className="min-w-[3ch] text-center text-white">{fontSize}px</span>
            <button
              onClick={() => setFontSize((s) => Math.min(MAX_FONT_SIZE, s + FONT_STEP))}
              className="rounded bg-[#262626] px-3 py-1 text-white hover:bg-[#404040]"
            >
              +
            </button>
          </div>
        </div>

        {error && (
          <p className="mt-4 text-sm text-[#f87171]">{error}</p>
        )}

        <div
          className="mt-8 min-h-[200px] rounded-lg bg-[#171717] p-6 text-white"
          style={{ fontSize: `${fontSize}px`, lineHeight: 1.4 }}
        >
          {transcript || (
            <span className="text-[#525252]">
              {listening ? "Listening…" : "Start the microphone to see live captions."}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
