export interface SpeechRecognitionResultLike {
  readonly 0?: { readonly transcript?: string };
}

export interface SpeechRecognitionEventLike {
  readonly results?: ArrayLike<SpeechRecognitionResultLike>;
}

export interface SpeechRecognitionInstance {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: { error?: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type SpeechCtor = new () => SpeechRecognitionInstance;

export interface SpeechWindowLike {
  SpeechRecognition?: SpeechCtor;
  webkitSpeechRecognition?: SpeechCtor;
}

export function getSpeechRecognitionCtor(win: SpeechWindowLike = window as unknown as SpeechWindowLike): SpeechCtor | null {
  return win.SpeechRecognition ?? win.webkitSpeechRecognition ?? null;
}

export function isSpeechRecognitionSupported(win: SpeechWindowLike = window as unknown as SpeechWindowLike): boolean {
  return getSpeechRecognitionCtor(win) !== null;
}

export interface SpeechCaptureOptions {
  onTranscript: (text: string) => void;
  onEnd?: () => void;
  onError?: (message: string) => void;
  lang?: string;
  win?: SpeechWindowLike;
}

export function startSpeechCapture(options: SpeechCaptureOptions): { stop: () => void } | null {
  const Ctor = getSpeechRecognitionCtor(options.win);
  if (!Ctor) {
    options.onError?.('Voice dictation requires a browser with Web Speech API support.');
    return null;
  }
  const recognition = new Ctor();
  recognition.lang = options.lang ?? 'en-US';
  recognition.interimResults = false;
  recognition.continuous = false;
  recognition.onresult = (event) => {
    const first = event.results?.[0]?.[0]?.transcript?.trim();
    if (first) options.onTranscript(first);
  };
  recognition.onerror = (event) => {
    options.onError?.(event.error ? `Voice error: ${event.error}` : 'Voice capture failed.');
  };
  recognition.onend = () => options.onEnd?.();
  recognition.start();
  return { stop: () => recognition.stop() };
}
