import React, { useState, useRef } from 'react';
import axios from 'axios';
import { Mic, MicOff, Volume2 } from 'lucide-react';

const VoiceAssistant = () => {
  const [isRecording, setIsRecording] = useState(false);
  const [response, setResponse] = useState(null);
  const [loading, setLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef(null);
  const [transcript, setTranscript] = useState('');
  const timeoutRef = useRef(null);

  const startRecording = () => {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      
      recognitionRef.current.continuous = true;
      recognitionRef.current.interimResults = true;
      recognitionRef.current.lang = 'en-US';
      
      recognitionRef.current.onstart = () => {
        setIsRecording(true);
        setIsListening(true);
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
        
        // Clear existing timeout
        if (timeoutRef.current) {
          clearTimeout(timeoutRef.current);
        }
        
        // Set new timeout to process after 2 seconds of silence
        if (currentTranscript.trim()) {
          timeoutRef.current = setTimeout(() => {
            if (recognitionRef.current) {
              recognitionRef.current.stop();
            }
            processVoiceCommand(currentTranscript);
          }, 2000);
        }
      };
      
      recognitionRef.current.onend = () => {
        setIsRecording(false);
        setIsListening(false);
        if (timeoutRef.current) {
          clearTimeout(timeoutRef.current);
        }
      };
      
      recognitionRef.current.onerror = (event) => {
        console.error('Speech recognition error:', event.error);
        setIsRecording(false);
        setIsListening(false);
      };
      
      recognitionRef.current.start();
    } else {
      alert('Speech recognition not supported in this browser');
    }
  };

  const stopRecording = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    if (transcript.trim()) {
      processVoiceCommand(transcript);
    }
  };

  const processVoiceCommand = async (userTranscript) => {
    setLoading(true);
    try {
      const result = await axios.post('http://localhost:8000/api/voice-command', {
        audio_data: btoa(userTranscript) // Send transcript as base64
      });
      setResponse(result.data);
      
      // Play audio response if available
      if (result.data.audio_response) {
        playAudioResponse(result.data.audio_response);
      } else {
        // Fallback: use browser's speech synthesis
        speakText(result.data.response);
      }
    } catch (error) {
      console.error('Error processing voice command:', error);
    }
    setLoading(false);
  };

  const playAudioResponse = (audioBase64) => {
    try {
      const audio = new Audio(`data:audio/mp3;base64,${audioBase64}`);
      audio.play();
    } catch (error) {
      console.error('Error playing audio:', error);
    }
  };

  const speakText = (text) => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.8;
      utterance.pitch = 1;
      utterance.volume = 1;
      speechSynthesis.speak(utterance);
    }
  };

  return (
    <div className="p-6">
      <h2 className="text-3xl font-bold mb-6">Voice Assistant</h2>
      
      <div className="bg-white rounded-lg shadow p-6 mb-6">
        <div className="text-center">
          <button
            onClick={isRecording ? stopRecording : startRecording}
            disabled={loading}
            className={`w-32 h-32 rounded-full flex items-center justify-center text-white text-2xl transition-colors ${
              isRecording 
                ? 'bg-red-600 animate-pulse' 
                : 'bg-blue-600 hover:bg-blue-700'
            } disabled:opacity-50`}
          >
            {isRecording ? <MicOff size={48} /> : <Mic size={48} />}
          </button>
          
          <p className="mt-4 text-gray-600">
            {isRecording 
              ? 'Listening... Speak now!' 
              : loading 
                ? 'Processing...' 
                : 'Click to start recording'
            }
          </p>
          
          {transcript && (
            <p className="mt-2 text-sm text-blue-600">
              Heard: "{transcript}"
            </p>
          )}
        </div>
      </div>
      
      {response && (
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-xl font-semibold mb-4">Voice Assistant Response</h3>
          
          <div className="mb-4">
            <h4 className="font-semibold mb-2">What you said:</h4>
            <p className="text-gray-700 bg-gray-100 p-3 rounded">
              "{response.transcription}"
            </p>
          </div>
          
          <div className="mb-4">
            <h4 className="font-semibold mb-2 flex items-center gap-2">
              AI Response:
              <button
                onClick={() => speakText(response.response)}
                className="text-blue-600 hover:text-blue-800"
                title="Play audio"
              >
                <Volume2 size={20} />
              </button>
            </h4>
            <p className="text-gray-700 bg-blue-50 p-3 rounded">
              {response.response}
            </p>
          </div>
          
          {response.action_taken && (
            <div className="mb-4">
              <h4 className="font-semibold mb-2">Action Taken:</h4>
              <p className="text-green-700 bg-green-50 p-3 rounded">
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