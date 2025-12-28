import React, { useState, useEffect, useRef } from "react";
import { getHumeTTS } from "@/utils/humeTTS";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/use-toast";
import { MicIcon, MicOffIcon, PauseIcon, SendIcon, Volume2Icon, VolumeXIcon, PhoneOffIcon } from "lucide-react";
import axios from "axios";

interface Message {
  sender: "user" | "ai";
  text: string;
  transcript?: string;
}

interface VoiceVideoInterviewProps {
  companyLogo?: string;
  jobTitle?: string;
  companyName?: string;
}

export default function VoiceVideoInterview() {
  const [micMode, setMicMode] = useState(false); // Open mic mode
  const [isUserTurn, setIsUserTurn] = useState(false); // Track whose turn
  const recognitionRef = useRef<any>(null);
  const [conversation, setConversation] = useState<Message[]>([
    {
      sender: "ai",
      text: `Welcome to your live AI interview! Let's begin. Tell me about yourself.`,
    },
  ]);
  const [input, setInput] = useState("");
  const [isRecording, setIsRecording] = useState(false);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [ttsEnabled, setTtsEnabled] = useState(true);
  const [callActive, setCallActive] = useState(true);
  const [callSeconds, setCallSeconds] = useState(0);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const { toast } = useToast();
  const ttsRef = useRef<SpeechSynthesisUtterance | null>(null);

  // Speak only the latest AI reply, never duplicates
  useEffect(() => {
    if (!ttsEnabled) return;
    const lastMsg = conversation[conversation.length - 1];
    if (lastMsg && lastMsg.sender === 'ai') {
      getHumeTTS(lastMsg.text, "ebba4902-69de-4e01-9846-d8feba5a1a3f");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [conversation, ttsEnabled]);

  // Timer
  React.useEffect(() => {
    if (!callActive) return;
    const timer = setInterval(() => setCallSeconds((s) => s + 1), 1000);
    return () => clearInterval(timer);
  }, [callActive]);

  // Setup mic only (no camera)
  const setupMic = async () => {
    console.log('[MicMode] setupMic called');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      console.log('[MicMode] setupMic success: stream acquired');
    } catch (error) {
      toast({ title: "Microphone Access Denied", description: "Please allow microphone access.", variant: "destructive" });
      console.error('[MicMode] setupMic error:', error);
    }
  };

  // --- Open Mic Mode: SpeechRecognition ---
  // Handle Mic Mode toggle
  const handleMicModeToggle = () => {
    setMicMode((m) => {
      if (!m) {
        setIsUserTurn(true);
        console.log('[MicMode] Turned ON: isUserTurn set to true');
      }
      return !m;
    });
  };

  // Ensure mic permission before starting speech recognition
  const ensureMicAccessAndStart = async () => {
    console.log('[MicMode] ensureMicAccessAndStart called');
    await setupMic();
    startSpeechRecognition();
  };

  // Auto-start listening when mic mode is toggled ON and it's user's turn
  useEffect(() => {
    if (micMode && isUserTurn && !isRecording) {
      ensureMicAccessAndStart();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [micMode, isUserTurn]);

  const startSpeechRecognition = () => {
    console.log('[MicMode] startSpeechRecognition called');
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      toast({ title: "Speech Recognition not supported", description: "Try Chrome or Edge.", variant: "destructive" });
      return;
    }
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    recognition.lang = 'en-US';
    recognition.interimResults = true;
    recognition.continuous = false;
    recognition.onstart = () => {
      setIsRecording(true);
      console.log('[MicMode] SpeechRecognition started');
    };
    recognition.onerror = (e: any) => {
      setIsRecording(false);
      toast({ title: "Speech Recognition Error", description: e.error, variant: "destructive" });
      console.error('[MicMode] SpeechRecognition error:', e);
    };
    let finalTranscript = '';
    recognition.onresult = (event: any) => {
      let interim = '';
      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) finalTranscript += event.results[i][0].transcript;
        else interim += event.results[i][0].transcript;
      }
      setInput(finalTranscript + interim);
      console.log('[MicMode] SpeechRecognition interim/final:', finalTranscript + interim);
    };
    recognition.onend = () => {
      setIsRecording(false);
      const spoken = finalTranscript.trim();
      if (spoken) {
        setInput('');
        handleSend(undefined, spoken);
        console.log('[MicMode] SpeechRecognition ended, transcript sent:', spoken);
      } else {
        console.log('[MicMode] SpeechRecognition ended, nothing spoken');
      }
    };
    recognitionRef.current = recognition;
    recognition.start();
  };

  // Start/stop recording
  const startRecording = async () => {
    if (!streamRef.current) await setupMic();
    if (!streamRef.current) return;
    const mediaRecorder = new MediaRecorder(streamRef.current);
    mediaRecorderRef.current = mediaRecorder;
    const chunks: BlobPart[] = [];
    mediaRecorder.ondataavailable = (event) => { chunks.push(event.data); };
    mediaRecorder.onstop = () => {
      const blob = new Blob(chunks, { type: "audio/webm" });
      setAudioBlob(blob);
      handleSend(blob);
    };
    mediaRecorder.start();
    setIsRecording(true);
  };
  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  // Mute mic (stop tracks)
  const toggleMute = () => {
    setIsMuted((m) => {
      if (streamRef.current) {
        streamRef.current.getAudioTracks().forEach((track) => (track.enabled = m));
      }
      return !m;
    });
  };

  // Speaker (TTS) toggle
  const toggleTts = () => {
    setTtsEnabled((on) => {
      if (!on && ttsRef.current) {
        window.speechSynthesis.cancel();
      }
      return !on;
    });
  };

  // End call
  const endCall = () => {
    setCallActive(false);
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
    }
    window.speechSynthesis.cancel();
  };

  // Send text or audio to backend
  // In micMode, treat input as transcript
  const handleSend = async (audio?: Blob, transcriptOverride?: string) => {
    const userMessage = transcriptOverride ?? input;
    if (!userMessage && !audio) return;
    setIsLoading(true);
    let formData = new FormData();
    if (audio) {
      formData.append("audio", audio, "audio.webm");
    } else {
      formData.append("text", userMessage);
    }
    // Add previous AI message as prompt for context
    const lastAI = [...conversation].reverse().find((m) => m.sender === "ai");
    if (lastAI) formData.append("prompt", lastAI.text);
    // Show user transcript in chat immediately
    if (micMode && userMessage.trim()) {
      setConversation((prev) => [...prev, { sender: "user", text: userMessage }]);
      setInput("");
    }
    try {
      const token = localStorage.getItem("authToken") || localStorage.getItem("access") || localStorage.getItem("token");
      const res = await axios.post("/api/accounts/ai-gemini-interview/", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
          Authorization: token ? `Bearer ${token}` : undefined,
        },
      });
      const aiFeedback = res.data.ai_feedback;
      const nextQuestion = res.data.next_question;
      const transcript = res.data.transcript;
      setConversation((prev) => {
        const newMessages = [
          ...prev,
          audio ? { sender: "user", text: transcript || "[Voice Response]", transcript } : { sender: "user", text: input }
        ];
        // Only add feedback if not duplicate
        // Combine feedback and next question into a single AI message
        if (aiFeedback && nextQuestion) {
          newMessages.push({ sender: "ai", text: `${aiFeedback}\n\n${nextQuestion}` });
        } else if (aiFeedback) {
          newMessages.push({ sender: "ai", text: aiFeedback });
        } else if (nextQuestion) {
          newMessages.push({ sender: "ai", text: nextQuestion });
        }
        return newMessages;
      });
      setInput("");
      setAudioBlob(null);
      // In micMode, after AI speaks, open mic for user
      if (micMode) setTimeout(() => setIsUserTurn(true), 1000);
    } catch (err) {
      toast({ title: "Error", description: "Failed to get AI response.", variant: "destructive" });
    }
    setIsLoading(false);
  };

  // Text-to-speech for AI messages (if speaker enabled)
  // Ensure voices are loaded before using them
  const [voicesLoaded, setVoicesLoaded] = React.useState(false);
  React.useEffect(() => {
    const synth = window.speechSynthesis;
    const handleVoicesChanged = () => setVoicesLoaded(true);
    synth.onvoiceschanged = handleVoicesChanged;
    // In some browsers, voices may already be loaded
    if (synth.getVoices().length > 0) setVoicesLoaded(true);
    return () => { synth.onvoiceschanged = null; };
  }, []);

// Track if user has interacted with the page
const [userHasInteracted, setUserHasInteracted] = React.useState(false);
React.useEffect(() => {
  const enableTTS = () => setUserHasInteracted(true);
  window.addEventListener('click', enableTTS, { once: true });
  window.addEventListener('keydown', enableTTS, { once: true });
  return () => {
    window.removeEventListener('click', enableTTS);
    window.removeEventListener('keydown', enableTTS);
  };
}, []);



  // Use browser TTS for AI voice (female)
  const speak = async (text: string, sender: "user" | "ai" = "ai", voiceName?: string) => {
    if (!ttsEnabled) return;
    if (sender === "ai") {
      try {
        await getBrowserTTS(text, voiceName);
      } catch (e) {
        // fallback: do nothing
      }
      // In micMode, after AI speaks, auto-open mic for user
      if (micMode) {
        setIsUserTurn(true);
        ensureMicAccessAndStart();
      }
    }
  };

  // Speak all new AI messages
  const lastSpokenIdx = React.useRef(-1);
  React.useEffect(() => {
    if (!callActive) return;
    // Speak any new AI messages since lastSpokenIdx
    (async () => {
      for (let i = lastSpokenIdx.current + 1; i < conversation.length; i++) {
        const msg = conversation[i];
        if (msg.sender === "ai") {
          await speak(msg.text, "ai");
        }
      }
      lastSpokenIdx.current = conversation.length - 1;
    })();
    // eslint-disable-next-line
  }, [conversation, ttsEnabled, callActive, voicesLoaded]);

  // Format timer
  const formatTime = (s: number) => `${Math.floor(s / 60)}:${(s % 60).toString().padStart(2, "0")}`;

  // Simple animated waveform
  const Waveform = () => (
    <div className="flex items-center justify-center h-8 gap-1">
      {[...Array(12)].map((_, i) => (
        <div
          key={i}
          className="w-1 rounded bg-red-400 animate-pulse"
          style={{ height: `${6 + Math.abs(Math.sin(Date.now() / 200 + i)) * 18}px`, transition: "height 0.2s" }}
        />
      ))}
      </div>
    );

  if (!callActive) {
    return (
      <div className="container mx-auto p-6 max-w-4xl flex flex-col items-center justify-center h-[80vh]">
        <Card className="w-full max-w-lg">
          <CardHeader>
            <CardTitle>Interview Ended</CardTitle>
            </CardHeader>
            <CardContent>
            <div className="text-center mb-4">Thank you for participating in the interview!</div>
            <div className="bg-gray-50 rounded-lg p-4 h-72 overflow-y-auto mb-4">
              {conversation.map((msg, idx) => (
                <div key={idx} className={`mb-2 flex ${msg.sender === "user" ? "justify-end" : "justify-start"}`}>
                  <div className={`rounded-lg px-4 py-2 max-w-xs ${msg.sender === "user" ? "bg-blue-500 text-white" : "bg-gray-200 text-gray-900"}`}>
                    {msg.text}
                    {msg.transcript && <div className="text-xs text-gray-400 mt-1">({msg.transcript})</div>}
                  </div>
                </div>
              ))}
                  </div>
                </CardContent>
              </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 max-w-4xl flex gap-8">
      {/* Left: Call panel */}
      <div className="w-full max-w-xs bg-white rounded-xl shadow p-6 flex flex-col items-center">
        <div className="font-bold text-lg text-center mb-1">AI Interview by NexStep</div>
        <Waveform />
        <div className="text-center text-gray-600 mt-2 mb-4 text-lg font-mono">{formatTime(callSeconds)}</div>
        {/* Mic Mode Button in Call Panel */}
        <Button
          variant={micMode ? "default" : "outline"}
          size="lg"
          onClick={handleMicModeToggle}
          title="Mic Mode"
          className="w-full mb-4 px-8 py-3 text-lg font-bold shadow-md"
        >
          {micMode ? <MicIcon className="h-6 w-6 mr-2" /> : <MicOffIcon className="h-6 w-6 mr-2" />}
          {micMode ? "Mic Mode On" : "Mic Mode Off"}
        </Button>
        <div className="flex gap-4 mt-2 items-center">

          <Button variant={ttsEnabled ? "default" : "outline"} size="icon" onClick={toggleTts} title="Speaker">
            {ttsEnabled ? <Volume2Icon className="h-5 w-5" /> : <VolumeXIcon className="h-5 w-5" />}
          </Button>
          <Button variant="destructive" size="icon" onClick={endCall} title="End Call">
            <PhoneOffIcon className="h-5 w-5" />
          </Button>
          {/* TTS Voice Dropdown */}

        </div>
      </div>
      {/* Right: Transcript/chat */}
      <div className="flex-1">

        <div className="mb-2 font-semibold text-lg">Interview Transcript</div>
        <div className="bg-gray-50 rounded-lg p-4 h-96 overflow-y-auto mb-4">
          {conversation.map((msg, idx) => (
            <div key={idx} className={`mb-2 flex ${msg.sender === "user" ? "justify-end" : "justify-start"}`}>
              <div className={`rounded-lg px-4 py-2 max-w-xs ${msg.sender === "user" ? "bg-blue-500 text-white" : "bg-gray-200 text-gray-900"}`}>
                {msg.text}
                {msg.transcript && <div className="text-xs text-gray-400 mt-1">({msg.transcript})</div>}
              </div>
            </div>
          ))}
          {isLoading && <div className="text-center text-gray-400">AI is thinking...</div>}
              </div>
              <div className="flex gap-2">
          <input
            className="flex-1 border rounded px-3 py-2"
            type="text"
            placeholder="Type your answer..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter") handleSend(); }}
            disabled={isLoading || (micMode && isUserTurn)}
          />
          <Button onClick={() => handleSend()} disabled={isLoading || !input || (micMode && isUserTurn)}>
            <SendIcon className="h-4 w-4" />
          </Button>
          {!micMode && !isRecording ? (
            <Button onClick={startRecording} disabled={isLoading}>
              <MicIcon className="h-4 w-4" />
            </Button>
          ) : !micMode && isRecording ? (
            <Button onClick={stopRecording} variant="destructive">
              <PauseIcon className="h-4 w-4" />
            </Button>
          ) : null}
          {/* Open Mic Mode: show "Start Speaking" when it's user's turn */}
          {micMode && isUserTurn && !isRecording && (
            <Button onClick={ensureMicAccessAndStart} disabled={isLoading}>
              <MicIcon className="h-4 w-4" /> Start Speaking
            </Button>
          )}
          {micMode && isRecording && (
            <Button onClick={() => { recognitionRef.current && recognitionRef.current.stop(); }} variant="destructive">
              <PauseIcon className="h-4 w-4" /> Stop
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
