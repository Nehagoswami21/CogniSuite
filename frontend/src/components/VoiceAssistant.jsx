import React, { useState, useRef } from 'react';
import axios from 'axios';
import { Mic, MicOff, Volume2, Loader2 } from 'lucide-react';

const API_URL = import.meta.env.VITE_API_URL || 'https://cognisuite.onrender.com';

const VoiceAssistant = () => {
  const [isRecording, setIsRecording] = useState(false);
  const [response, setResponse] = useState(null);
  const [loading, setLoading] = useState(false);
  const recognitionRef = useRef(null);
  const [transcript, setTranscript] = useState('');
  const [error, setError] = useState('');
  const timeoutRef = useRef(null);

  const startRecording = () => {
    setError('');
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = true;
      recognitionRef.current.interimResults = true;
      recognitionRef.current.lang = 'en-US';

      recognitionRef.current.onstart = () => {
        setIsRecording(true);
        setTranscript('');
      };

      recognitionRef.current.onresult = (event) => {
        let interimTranscript = '';
        let finalTranscript = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          if (event.results[i].isFinal) {
            finalTranscript += event.results[i][0].transcript;
          } else {
            interimTranscript += event.results[i][0].transcript;
          }
        }
        const currentTranscript = finalTranscript || interimTranscript;
        setTranscript(currentTranscript);

        if (timeoutRef.current) clearTimeout(timeoutRef.current);
        if (currentTranscript.trim()) {
          timeoutRef.current = setTimeout(() => {
            if (recognitionRef.current) recognitionRef.current.stop();
            processVoiceCommand(currentTranscript);
          }, 2000);
        }
      };

      recognitionRef.current.onend = () => {
        setIsRecording(false);
        if (timeoutRef.current) clearTimeout(timeoutRef.current);
      };

      recognitionRef.current.onerror = (event) => {
        setError(`Speech recognition error: ${event.error}`);
        setIsRecording(false);
      };

      recognitionRef.current.start();
    } else {
      setError('Speech recognition is not supported in this browser. Try Chrome or Edge.');
    }
  };

  const stopRecording = () => {
    if (recognitionRef.current) recognitionRef.current.stop();
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    if (transcript.trim()) processVoiceCommand(transcript);
  };

  const processVoiceCommand = async (userTranscript) => {
    setLoading(true);
    setError('');
    try {
      const result = await axios.post(`${API_URL}/api/voice-command`, {
        audio_data: btoa(unescape(encodeURIComponent(userTranscript))),
      });
      setResponse(result.data);
      if (result.data.audio_response) {
        playAudioResponse(result.data.audio_response);
      } else if (result.data.response) {
        speakText(result.data.response);
      }
    } catch (err) {
      setError(err?.response?.data?.detail || 'Error processing voice command. Make sure the backend API is awake.');
    }
    setLoading(false);
  };

  const playAudioResponse = (audioBase64) => {
    try {
      const audio = new Audio(`data:audio/mp3;base64,${audioBase64}`);
      audio.play();
    } catch (err) {
      console.error('Error playing audio:', err);
    }
  };

  const speakText = (text) => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.92;
      speechSynthesis.speak(utterance);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      {/* Floating Animated Audio Orb Card */}
      <div className="glass-panel rounded-2xl p-10 flex flex-col items-center justify-center text-center">
        <div className="relative flex items-center justify-center">
          {/* Outer pulsing halo rings */}
          <span
            className={`absolute h-40 w-40 rounded-full transition-all duration-500 ${isRecording ? 'animate-ping opacity-30' : 'opacity-15'}`}
            style={{ background: 'var(--run-gradient)' }}
          />
          <span
            className={`absolute h-36 w-36 rounded-full blur-xl transition-opacity duration-300 ${isRecording ? 'opacity-65' : 'opacity-30'}`}
            style={{ background: 'var(--run-gradient)' }}
          />

          <button
            onClick={isRecording ? stopRecording : startRecording}
            disabled={loading}
            aria-label={isRecording ? 'Stop voice recording' : 'Start voice recording'}
            className="btn-shimmer relative z-10 flex h-28 w-28 items-center justify-center rounded-full text-white transition-transform hover:scale-105 disabled:opacity-50"
            style={{
              background: isRecording ? 'linear-gradient(135deg, #ef4444, #f97316)' : 'var(--run-gradient)',
            }}
          >
            {loading ? (
              <Loader2 size={36} className="animate-spin" />
            ) : isRecording ? (
              <MicOff size={36} />
            ) : (
              <Mic size={36} />
            )}
          </button>
        </div>

        {/* Mini animated wave bars when recording */}
        {isRecording && (
          <div className="mt-6 flex items-center gap-1.5 h-5">
            {[0, 1, 2, 3, 4].map((i) => (
              <span
                key={i}
                className="w-1 rounded-full animate-bounce"
                style={{
                  height: `${10 + (i % 3) * 6}px`,
                  backgroundColor: 'var(--accent)',
                  animationDelay: `${i * 0.12}s`,
                }}
              />
            ))}
          </div>
        )}

        <p className="mt-5 text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
          {isRecording
            ? 'Listening... Speak now!'
            : loading
              ? 'Processing voice command...'
              : 'Tap the orb to start speaking'}
        </p>
        <p className="mt-1 text-xs" style={{ color: 'var(--text-muted)' }}>
          Auto-sends after 2 seconds of silence
        </p>

        {transcript && (
          <div
            className="mt-4 rounded-xl border px-4 py-2 text-xs font-medium"
            style={{
              backgroundColor: 'var(--bg-input)',
              borderColor: 'var(--border-glass)',
              color: 'var(--accent)',
            }}
          >
            Heard: &ldquo;{transcript}&rdquo;
          </div>
        )}

        {error && (
          <div className="mt-4 rounded-xl border border-rose-400/40 bg-rose-500/10 px-4 py-2 text-xs text-rose-400">
            {error}
          </div>
        )}
      </div>

      {/* Response Card */}
      {response && (
        <div className="spatial-enter glass-panel rounded-2xl p-6 space-y-4">
          <h3 className="text-sm font-semibold" style={{ color: 'var(--text-primary)' }}>
            Voice Assistant Response
          </h3>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider mb-1.5" style={{ color: 'var(--text-muted)' }}>
              You Said
            </h4>
            <p
              className="rounded-xl border p-3 text-sm"
              style={{
                backgroundColor: 'var(--bg-input)',
                borderColor: 'var(--border-glass)',
                color: 'var(--text-primary)',
              }}
            >
              &ldquo;{response.transcription}&rdquo;
            </p>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <h4 className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                AI Response
              </h4>
              <button
                onClick={() => speakText(response.response)}
                className="inline-flex items-center gap-1 text-xs font-medium transition hover:opacity-80"
                style={{ color: 'var(--accent)' }}
                title="Play audio"
              >
                <Volume2 size={15} /> Replay
              </button>
            </div>
            <p
              className="rounded-xl border p-3 text-sm leading-relaxed"
              style={{
                backgroundColor: 'var(--accent-soft)',
                borderColor: 'var(--border-glass)',
                color: 'var(--text-primary)',
              }}
            >
              {response.response}
            </p>
          </div>

          {response.action_taken && (
            <div>
              <h4 className="text-xs font-semibold uppercase tracking-wider mb-1.5" style={{ color: 'var(--text-muted)' }}>
                Action Taken
              </h4>
              <p
                className="rounded-xl border p-3 text-xs font-mono"
                style={{
                  backgroundColor: 'var(--bg-input)',
                  borderColor: 'var(--border-glass)',
                  color: 'var(--text-secondary)',
                }}
              >
                {response.action_taken}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default VoiceAssistant;
