import React, { useState, useRef, useEffect } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Bot, Send, Mic, MicOff, Sparkles, Loader2 } from "lucide-react";
import clsx from "clsx";
import { useToast } from "@/components/ui/use-toast";

// Message type
interface Message {
  id: string;
  type: "user" | "bot";
  content: string;
  timestamp: Date;
}

const ChatBot: React.FC = () => {
  const { toast } = useToast();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async () => {
    if (!input.trim()) return;
    const userMessage: Message = {
      id: Date.now().toString(),
      type: "user",
      content: input.trim(),
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsTyping(true);
    try {
      const res = await fetch("/api/chat/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: userMessage.content }),
      });
      const data = await res.json();
      const aiMessage: Message = {
        id: Date.now().toString() + "-ai",
        type: "bot",
        content: data.ai_response || "[No response from AI]",
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, aiMessage]);
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now().toString() + "-ai-error",
          type: "bot",
          content: "[Error contacting AI backend]",
          timestamp: new Date(),
        },
      ]);
    }
    setIsTyping(false);
  };

  const toggleRecording = () => {
    if (isRecording) {
      setIsRecording(false);
      toast({
        title: "Recording Stopped",
        description: "Voice input feature coming soon!",
      });
    } else {
      setIsRecording(true);
      toast({
        title: "Recording Started",
        description: "Speak your message clearly. This feature is simulated for demo purposes.",
      });
      setTimeout(() => {
        setIsRecording(false);
        setInput("This would be your transcribed voice message...");
      }, 3000);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[80vh]">
      <Card className="w-full max-w-2xl">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bot className="h-5 w-5" />
            AI Chat Bot
          </CardTitle>
          <CardDescription>
            Chat with the AI about anything!
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <div className="flex flex-col h-[60vh] overflow-y-auto px-6 py-4 bg-muted rounded-t-lg">
            {messages.length === 0 ? (
              <div className="text-center text-muted-foreground mt-24">
                <Sparkles className="mx-auto mb-2 h-8 w-8 opacity-70" />
                <div className="text-lg font-semibold">Say hi to the AI!</div>
                <div className="text-xs mt-1">Start chatting below.</div>
              </div>
            ) : (
              messages.map((msg) => (
                <div
                  key={msg.id}
                  className={clsx(
                    "flex mb-3",
                    msg.type === "user" ? "justify-end" : "justify-start",
                  )}
                >
                  <div
                    className={clsx(
                      "rounded-lg px-4 py-2 max-w-[80%]",
                      msg.type === "user"
                        ? "bg-primary text-primary-foreground rounded-br-none"
                        : "bg-white border rounded-bl-none",
                    )}
                  >
                    <div className="text-sm whitespace-pre-wrap">{msg.content}</div>
                    <div className="text-xs text-muted-foreground text-right mt-1">
                      {msg.type === "user" ? "You" : "AI"}
                    </div>
                  </div>
                </div>
              ))
            )}
            {isTyping && (
              <div className="flex items-center gap-2 mt-2">
                <Loader2 className="animate-spin h-4 w-4 text-muted-foreground" />
                <span className="text-xs text-muted-foreground">AI is typing...</span>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
          <form
            className="flex items-center gap-2 p-4 border-t bg-background rounded-b-lg"
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
          >
            <Input
              className="flex-1"
              placeholder="Type your message..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={isTyping}
              autoFocus
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  handleSendMessage();
                }
              }}
            />
            <Button
              type="button"
              onClick={handleSendMessage}
              disabled={!input.trim() || isTyping}
              className="shrink-0"
            >
              <Send className="h-4 w-4 mr-1" />
              Send
            </Button>
            <Button
              type="button"
              variant={isRecording ? "destructive" : "secondary"}
              onClick={toggleRecording}
              className="shrink-0"
            >
              {isRecording ? (
                <MicOff className="h-4 w-4" />
              ) : (
                <Mic className="h-4 w-4" />
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default ChatBot;
