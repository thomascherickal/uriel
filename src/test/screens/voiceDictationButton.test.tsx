import { act, fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

type Opts = { onTranscript: (t: string) => void; onError: (m: string) => void; onEnd: () => void };
const sr = vi.hoisted(() => ({ supported: vi.fn(() => true), start: vi.fn(), stop: vi.fn(), opts: null as Opts | null }));
vi.mock('../../services/voice/speechRecognition', () => ({
  isSpeechRecognitionSupported: sr.supported,
  startSpeechCapture: (o: Opts) => { sr.opts = o; return sr.start(o); },
}));
import { VoiceDictationButton } from '../../components/voice/VoiceDictationButton';

beforeEach(() => { sr.supported.mockReturnValue(true); sr.start.mockReset(); sr.stop.mockReset(); });

describe('VoiceDictationButton', () => {
  it('is disabled with an explanation when speech is unsupported', () => {
    sr.supported.mockReturnValue(false);
    render(<VoiceDictationButton onTranscript={vi.fn()} />);
    const btn = screen.getByRole('button', { name: 'Dictate with microphone' });
    expect(btn).toBeDisabled();
    expect(btn).toHaveAttribute('title', 'Web Speech API not supported in this browser');
  });

  it('starts, forwards transcripts, and stops on second click', () => {
    sr.start.mockReturnValue({ stop: sr.stop });
    const onTranscript = vi.fn();
    render(<VoiceDictationButton onTranscript={onTranscript} label="Speak" />);
    fireEvent.click(screen.getByRole('button', { name: 'Speak' }));
    act(() => sr.opts!.onTranscript('hello'));
    expect(onTranscript).toHaveBeenCalledWith('hello');
    fireEvent.click(screen.getByRole('button', { name: 'Stop voice dictation' }));
    expect(sr.stop).toHaveBeenCalled();
    expect(screen.getByRole('button', { name: 'Speak' })).toBeInTheDocument();
  });

  it('resets on end and on error, with or without an error handler', () => {
    sr.start.mockReturnValue({ stop: sr.stop });
    const onError = vi.fn();
    const { rerender } = render(<VoiceDictationButton onTranscript={vi.fn()} onError={onError} />);
    fireEvent.click(screen.getByRole('button'));
    act(() => sr.opts!.onError('denied'));
    expect(onError).toHaveBeenCalledWith('denied');
    fireEvent.click(screen.getByRole('button'));
    act(() => sr.opts!.onEnd());
    expect(screen.getByRole('button', { name: 'Dictate with microphone' })).toBeInTheDocument();
    rerender(<VoiceDictationButton onTranscript={vi.fn()} />);
    fireEvent.click(screen.getByRole('button'));
    act(() => sr.opts!.onError('x'));
    expect(screen.getByRole('button', { name: 'Dictate with microphone' })).toBeInTheDocument();
  });

  it('stays idle when capture cannot start', () => {
    sr.start.mockReturnValue(null);
    render(<VoiceDictationButton onTranscript={vi.fn()} />);
    fireEvent.click(screen.getByRole('button'));
    expect(screen.getByRole('button', { name: 'Dictate with microphone' })).toBeInTheDocument();
  });
});
