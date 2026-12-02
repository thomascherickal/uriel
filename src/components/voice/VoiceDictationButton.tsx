import React, { useRef, useState } from 'react';
import { Mic, MicOff } from 'lucide-react';
import { isSpeechRecognitionSupported, startSpeechCapture } from '../../services/voice/speechRecognition';

interface VoiceDictationButtonProps {
  onTranscript: (text: string) => void;
  onError?: (msg: string) => void;
  label?: string;
}

export const VoiceDictationButton: React.FC<VoiceDictationButtonProps> = ({
  onTranscript,
  onError,
  label = 'Dictate with microphone',
}) => {
  const [listening, setListening] = useState(false);
  const handleRef = useRef<{ stop: () => void } | null>(null);
  const supported = isSpeechRecognitionSupported();

  const toggle = () => {
    if (listening) {
      handleRef.current?.stop();
      handleRef.current = null;
      setListening(false);
      return;
    }
    const handle = startSpeechCapture({
      onTranscript: (text) => onTranscript(text),
      onError: (msg) => { setListening(false); onError?.(msg); },
      onEnd: () => { handleRef.current = null; setListening(false); },
    });
    if (handle) {
      handleRef.current = handle;
      setListening(true);
    }
  };

  return (
    <button
      type="button"
      className={`btn btn-sm ${listening ? 'btn-primary' : ''}`}
      onClick={toggle}
      disabled={!supported}
      aria-label={listening ? 'Stop voice dictation' : label}
      title={supported ? label : 'Web Speech API not supported in this browser'}
    >
      {listening ? <MicOff size={14} /> : <Mic size={14} />}
    </button>
  );
};
