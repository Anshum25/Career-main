import React, { useState, useRef, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import axios from 'axios';

const API_URL = '/api/accounts/ai-voice-interview/';

interface Message {
  sender: 'user' | 'ai';
  text: string;
  audioBase64?: string;
  debug?: any;
}

const INTERVIEW_TITLE = 'AI Voice Interview';

const VoiceAIInterview: React.FC = () => {
  const { token } = useAuth();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [recording, setRecording] = useState(false);
  const [mediaRecorder, setMediaRecorder] = useState<MediaRecorder | null>(null);
  const [audioChunks, setAudioChunks] = useState<Blob[]>([]);
  const [questionIdx, setQuestionIdx] = useState(0);
  const [currentQuestion, setCurrentQuestion] = useState<string | null>(null);
  const [callActive, setCallActive] = useState(true);
  const [micMuted, setMicMuted] = useState(false);
  const [speakerOn, setSpeakerOn] = useState(true);
  const [callStart, setCallStart] = useState<Date | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const [callDuration, setCallDuration] = useState(0);

  // Start call timer
  useEffect(() => {
    if (callActive && callStart) {
      timerRef.current = setInterval(() => {
        setCallDuration(Math.floor((Date.now() - callStart.getTime()) / 1000));
      }, 1000);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [callActive, callStart]);

  // Start interview on mount
  useEffect(() => {
    setCallStart(new Date());
    fetchNextQuestion(0, '');
    // eslint-disable-next-line
  }, []);

  // Handle TTS playback
  useEffect(() => {
    if (speakerOn && messages.length > 0) {
      const last = messages[messages.length - 1];
      if (last.sender === 'ai' && last.audioBase64 && audioRef.current) {
        audioRef.current.src = `data:audio/mp3;base64,${last.audioBase64}`;
        audioRef.current.play();
      }
    }
  }, [messages, speakerOn]);

  // Recording logic
  const startRecording = async () => {
    setError(null);
    setAudioChunks([]);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      setMediaRecorder(recorder);
      recorder.start();
      setRecording(true);
      recorder.ondataavailable = (e) => {
        setAudioChunks((prev) => [...prev, e.data]);
      };
      recorder.onstop = () => {
        setRecording(false);
        sendAudioAnswer();
      };
    } catch (err) {
      setError('Microphone access denied or not available.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorder && recording) {
      mediaRecorder.stop();
    }
  };

  const sendAudioAnswer = async () => {
    if (audioChunks.length === 0) return;
    setLoading(true);
    const audioBlob = new Blob(audioChunks, { type: 'audio/wav' });
    const formData = new FormData();
    formData.append('audio', audioBlob, 'answer.wav');
    formData.append('question_idx', questionIdx.toString());
    try {
      const res = await axios.post(API_URL, formData, {
        headers: {
          Authorization: token ? `Bearer ${token}` : '',
        },
      });
      handleAIResponse(res.data, '[voice]');
    } catch (err: any) {
      setError('Error sending audio answer.');
    } finally {
      setAudioChunks([]);
      setLoading(false);
    }
  };

  const sendTextAnswer = async () => {
    if (!input.trim()) return;
    setLoading(true);
    try {
      const res = await axios.post(API_URL, {
        answer: input,
        question_idx: questionIdx,
      }, {
        headers: {
          Authorization: token ? `Bearer ${token}` : '',
        },
      });
      handleAIResponse(res.data, '[text]');
    } catch (err: any) {
      setError('Error sending text answer.');
    } finally {
      setInput('');
      setLoading(false);
    }
  };

  const fetchNextQuestion = async (idx: number, answer: string) => {
    setLoading(true);
    try {
      const res = await axios.post(API_URL, {
        answer,
        question_idx: idx,
      }, {
        headers: {
          Authorization: token ? `Bearer ${token}` : '',
        },
      });
      handleAIResponse(res.data, '[init]');
    } catch (err: any) {
      setError('Error starting interview.');
    } finally {
      setLoading(false);
    }
  };

  const handleAIResponse = (data: any, mode: string) => {
    if (data.user_answer) {
      setMessages((prev) => [...prev, { sender: 'user', text: data.user_answer }]);
    }
    if (data.ai_feedback) {
      setMessages((prev) => [...prev, { sender: 'ai', text: data.ai_feedback, audioBase64: data.tts_audio, debug: data.debug }]);
    }
    setCurrentQuestion(data.next_question || data.question);
    setQuestionIdx(data.question_idx + 1);
    if (data.done) {
      setCallActive(false);
      setCurrentQuestion(null);
    }
  };

  const handleEndCall = () => {
    setCallActive(false);
    setCurrentQuestion(null);
    setMessages((prev) => [...prev, { sender: 'ai', text: 'Thank you for participating in the interview!' }]);
  };

  return (
    <div className="voice-ai-interview">
      <h2>{INTERVIEW_TITLE}</h2>
      <div className="call-panel">
        <span>Duration: {Math.floor(callDuration / 60)}:{('0' + (callDuration % 60)).slice(-2)}</span>
        <button onClick={() => setMicMuted((m) => !m)}>{micMuted ? 'Unmute' : 'Mute'}</button>
        <button onClick={() => setSpeakerOn((s) => !s)}>{speakerOn ? 'Speaker Off' : 'Speaker On'}</button>
        <button onClick={handleEndCall}>End Call</button>
      </div>
      <div className="chat-transcript">
        {messages.map((msg, idx) => (
          <div key={idx} className={`msg ${msg.sender}`}> 
            <b>{msg.sender === 'user' ? 'You' : 'AI'}:</b> {msg.text}
            {msg.audioBase64 && speakerOn && (
              <audio ref={audioRef} controls src={`data:audio/mp3;base64,${msg.audioBase64}`} style={{ display: 'none' }} />
            )}
            {msg.debug && <pre className="debug">{JSON.stringify(msg.debug, null, 2)}</pre>}
          </div>
        ))}
      </div>
      {callActive && (
        <div className="input-panel">
          <div className="question">{currentQuestion}</div>
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type your answer or use the mic..."
            disabled={loading}
          />
          <button onClick={sendTextAnswer} disabled={loading || !input.trim()}>Send</button>
          <button onClick={recording ? stopRecording : startRecording} disabled={loading}>
            {recording ? 'Stop Recording' : 'Record Answer'}
          </button>
          {recording && <div className="waveform">🎤 Recording...</div>}
        </div>
      )}
      {!callActive && <div className="thank-you">Thank you for participating in the interview!</div>}
      {error && <div className="error">{error}</div>}
    </div>
  );
};

export default VoiceAIInterview; 