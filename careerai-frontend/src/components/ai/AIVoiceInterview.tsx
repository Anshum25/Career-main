import React, { useState, useRef, useEffect } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
const synth = window.speechSynthesis;

interface Message {
  sender: "user" | "ai";
  text: string;
}

const AIVoiceInterview: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isListening, setIsListening] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const recognitionRef = useRef<any>(null);
  const [debugInfo, setDebugInfo] = useState<{request?: any, response?: any, error?: any}>({});
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [questionIdx, setQuestionIdx] = useState(0);
  const [currentQuestion, setCurrentQuestion] = useState("");

  // Speak text using browser TTS
  const speak = (text: string) => {
    if (!synth) return;
    const utter = new window.SpeechSynthesisUtterance(text);
    utter.lang = "en-US";
    synth.speak(utter);
  };

  // Call backend AI interview endpoint
  const callInterviewAPI = async (userAnswer: string, questionIdx: number) => {
    console.log('Calling API with:', { userAnswer, questionIdx });
    try {
      const token =
        localStorage.getItem("authToken") ||
        localStorage.getItem("access") ||
        localStorage.getItem("token");
      const payload = { text: userAnswer, question_idx: questionIdx, prompt: currentQuestion };
      setDebugInfo((prev) => ({ ...prev, request: payload, error: undefined }));
      const response = await fetch("/api/accounts/ai-gemini-interview/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify(payload),
      });
      const data = await response.json();
      console.log('API response:', data);
      setDebugInfo((prev) => ({ ...prev, response: data }));
      return data;
    } catch (err) {
      setError("Failed to get AI response. Please try again.");
      setDebugInfo((prev) => ({ ...prev, error: err }));
      return null;
    }
  };

  // On mount, fetch the initial question and show as AI message
  useEffect(() => {
    const fetchInitialQuestion = async () => {
      setIsLoading(true);
      const data = await callInterviewAPI("", 0);
      setIsLoading(false);
      if (data && data.question) {
        setMessages([{ sender: "ai", text: data.question }]);
        setCurrentQuestion(data.question);
        if (data.question_idx !== undefined) {
          setQuestionIdx(data.question_idx);
        }
      }
    };
    fetchInitialQuestion();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Send message (typed or via voice)
  const handleSendMessage = async (userMsg?: string) => {
    const trimmedInput = (userMsg ?? input).trim();
    if (!trimmedInput) return;
    setInput("");
    setIsLoading(true);
    const data = await callInterviewAPI(trimmedInput, questionIdx);
    setIsLoading(false);

    setMessages((prev) => {
      const newMessages: Message[] = [
        ...prev,
        { sender: "user", text: trimmedInput },
      ];
      if (data && typeof data.ai_feedback === "string" && data.ai_feedback.trim()) {
        newMessages.push({ sender: "ai", text: data.ai_feedback });
        speak(data.ai_feedback);
      }
      if (data && typeof data.next_question === "string" && data.next_question.trim()) {
        newMessages.push({ sender: "ai", text: data.next_question });
        setCurrentQuestion(data.next_question);
      }
      console.log("Updated messages:", newMessages);
      return [...newMessages]; // Always return a new array
    });
    if (data && data.question_idx !== undefined) {
      setQuestionIdx(data.question_idx);
    }
  };

  // Voice input logic
  const startListening = () => {
    if (!SpeechRecognition) {
      setError("SpeechRecognition not supported in this browser.");
      return;
    }
    setIsListening(true);
    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = "en-US";
    recognitionRef.current = recognition;

    recognition.onstart = () => {
      setError(null);
    };
    recognition.onerror = (event: any) => {
      setError("Speech recognition error: " + event.error);
      setIsListening(false);
    };
    recognition.onresult = async (event: any) => {
      setIsListening(false);
      const transcript = event.results[0][0].transcript;
      await handleSendMessage(transcript);
    };
    recognition.onend = () => {
      setIsListening(false);
    };
    recognition.start();
  };

  // --- Interview Chat Render ---
  return (
    <div className="container mx-auto p-6 max-w-2xl flex flex-col items-center justify-center min-h-[80vh]">
      <Card className="w-full">
        <CardHeader>
          <CardTitle>AI Interview by NexStep</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="bg-gray-50 rounded-lg p-4 h-64 overflow-y-auto mb-4">
            {messages.length === 0 ? (
              <div className="text-center text-gray-400">No messages yet.</div>
            ) : (
              messages.map((msg, idx) => (
                <div key={idx} className={`mb-2 flex ${msg.sender === "user" ? "justify-end" : "justify-start"}`}>
                  <div className={`rounded-lg px-4 py-2 max-w-xs ${msg.sender === "user" ? "bg-blue-500 text-white" : "bg-yellow-300 text-black"}`}>
                    {msg.text}
                  </div>
                </div>
              ))
            )}
            {isListening && <div className="text-center text-gray-400">Listening...</div>}
          </div>
          {error && <div className="text-red-500 mb-2">{error}</div>}
          <div className="flex gap-2 mb-2">
            <input
              className="flex-1 border rounded px-3 py-2"
              type="text"
              placeholder="Type your answer..."
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => { if (e.key === "Enter") handleSendMessage(); }}
              disabled={isLoading}
            />
            <Button onClick={() => handleSendMessage()} disabled={isLoading || !input.trim()}>
              Send
            </Button>
            <Button variant="outline" onClick={startListening} disabled={isListening || isLoading}>
              {isListening ? "Listening..." : "🎤"}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default AIVoiceInterview;