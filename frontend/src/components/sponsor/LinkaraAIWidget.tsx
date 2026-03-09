// frontend/src/components/sponsor/LinkaraAIWidget.tsx
// Production-ready AI Chat Widget with JWT Authentication
// Usage: <LinkaraAIWidget /> (automatically gets user from auth context)

import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  Send,
  Sparkles,
  User,
  ChevronDown,
  Loader2,
  RotateCcw,
  AlertCircle,
} from "lucide-react";
import { useTheme } from "../../App";
import { aiAgentAPI } from "../../api/aiAgent.api";

/* ---------- Types ---------- */
interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
}

/* ---------- Suggested Prompts ---------- */
const SUGGESTIONS = [
  "Find tech events in Colombo",
  "Show AI workshops under LKR 50,000",
  "What events need sponsors?",
  "Find education events near me",
];

/* ---------- Component ---------- */
const LinkaraAIWidget: React.FC = () => {
  const { isDarkMode } = useTheme();
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome",
      role: "assistant",
      content:
        "Hi! I'm Linkara's AI assistant 👋\n\nI can help you discover sponsorship opportunities, find events that match your interests, and answer questions about the platform.\n\nWhat are you looking for today?",
      timestamp: new Date(),
    },
  ]);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const hasMessages = messages.length > 1;

  /* ---------- Auto-scroll ---------- */
  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isOpen]);

  /* ---------- Focus input on open ---------- */
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 350);
    }
  }, [isOpen]);

  /* ---------- Health check on open ---------- */
  useEffect(() => {
    const runHealthCheck = async () => {
      if (!isOpen) return;
      try {
        await aiAgentAPI.checkHealth();
        setError(null);
      } catch (err: any) {
        setError(err?.message || "AI backend is unavailable");
      }
    };

    runHealthCheck();
  }, [isOpen]);

  /* ---------- Send Message ---------- */
  const sendMessage = async (text?: string) => {
    const messageText = text || input.trim();
    if (!messageText || isLoading) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      role: "user",
      content: messageText,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsLoading(true);
    setError(null);

    try {
      // Build conversation history
      const history = messages.map((m) => ({
        role: m.role,
        content: m.content,
      }));

      // Call secure API (handles JWT automatically)
      const data = await aiAgentAPI.sendMessage(messageText, history);

      setMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          role: "assistant",
          content: data.response,
          timestamp: new Date(),
        },
      ]);
    } catch (err: any) {
      console.error('AI Agent Error:', err);

      const status = err?.status;
      const message = String(err?.message || '');

      let errorMessage = "⚠️ Couldn't connect to the AI assistant.";

      if (status === 401 || message.includes('401') || message.includes('Unauthorized')) {
        errorMessage = "🔒 Session expired. Please log in again.";
      } else if (
        status === 403 ||
        message.includes('403') ||
        message.includes('Forbidden') ||
        /access denied|permission/i.test(message)
      ) {
        errorMessage = "⚠️ This account can't use AI chat. Please sign in as a sponsor or community admin.";
      } else if (status === 500 || status === 502 || status === 503 || message.includes('Backend error')) {
        errorMessage = "⚠️ AI backend is unavailable. Please try again later.";
      }

      setMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          role: "assistant",
          content: errorMessage,
          timestamp: new Date(),
        },
      ]);
      
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const resetChat = () => {
    setMessages([
      {
        id: "welcome",
        role: "assistant",
        content:
          "Hi! I'm Linkara's AI assistant 👋\n\nI can help you discover sponsorship opportunities, find events that match your interests, and answer questions about the platform.\n\nWhat are you looking for today?",
        timestamp: new Date(),
      },
    ]);
    setInput("");
    setError(null);
  };

  const formatTime = (d: Date) =>
    d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

  return (
    <div className="fixed bottom-6 right-6 z-[9999] flex flex-col items-end gap-3">
      {/* ── Chat Panel ── */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.96 }}
            transition={{ type: "spring", stiffness: 400, damping: 30 }}
            className={`w-[360px] sm:w-[400px] rounded-2xl overflow-hidden flex flex-col shadow-2xl border ${
              isDarkMode
                ? "bg-gray-900 border-gray-700/80"
                : "bg-white border-gray-200"
            }`}
            style={{ height: "520px" }}
          >
            {/* Header */}
            <div
              className="flex items-center justify-between px-4 py-3 flex-shrink-0"
              style={{
                background: "linear-gradient(135deg, #04445F 0%, #06657A 100%)",
              }}
            >
              <div className="flex items-center gap-3">
                <div className="relative w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center">
                  <Sparkles size={18} className="text-white" />
                  <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-400 border-2 border-[#04445F]" />
                </div>
                <div>
                  <p className="text-white text-sm font-bold tracking-tight leading-none">
                    Linkara AI
                  </p>
                  <p className="text-white/50 text-[10px] mt-0.5">
                    Sponsorship Assistant
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1">
                {hasMessages && (
                  <button
                    onClick={resetChat}
                    title="Reset chat"
                    className="p-1.5 rounded-lg text-white/60 hover:text-white hover:bg-white/10 transition-colors"
                  >
                    <RotateCcw size={14} />
                  </button>
                )}
                <button
                  onClick={() => setIsOpen(false)}
                  className="p-1.5 rounded-lg text-white/60 hover:text-white hover:bg-white/10 transition-colors"
                >
                  <ChevronDown size={18} />
                </button>
              </div>
            </div>

            {/* Error Banner */}
            {error && (
              <div className="px-4 py-2 bg-red-50 dark:bg-red-900/20 border-b border-red-200 dark:border-red-800 flex items-center gap-2">
                <AlertCircle size={14} className="text-red-600 dark:text-red-400" />
                <p className="text-xs text-red-600 dark:text-red-400">
                  {error}
                </p>
              </div>
            )}

            {/* Messages */}
            <div
              className={`flex-1 overflow-y-auto px-4 py-3 space-y-4 scrollbar-none ${
                isDarkMode ? "bg-gray-900" : "bg-gray-50/50"
              }`}
            >
              {messages.map((msg) => (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`flex gap-2.5 ${
                    msg.role === "user" ? "flex-row-reverse" : "flex-row"
                  }`}
                >
                  {/* Avatar */}
                  <div
                    className={`w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 ${
                      msg.role === "assistant"
                        ? "bg-[#04445F]"
                        : isDarkMode
                          ? "bg-gray-600"
                          : "bg-gray-300"
                    }`}
                  >
                    {msg.role === "assistant" ? (
                      <Sparkles size={13} className="text-white" />
                    ) : (
                      <User size={13} className={isDarkMode ? "text-white" : "text-gray-600"} />
                    )}
                  </div>

                  {/* Bubble */}
                  <div
                    className={`flex flex-col gap-1 max-w-[78%] ${
                      msg.role === "user" ? "items-end" : "items-start"
                    }`}
                  >
                    <div
                      className={`px-3.5 py-2.5 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap ${
                        msg.role === "user"
                          ? "bg-[#04445F] text-white rounded-tr-sm"
                          : isDarkMode
                            ? "bg-gray-800 text-gray-200 border border-gray-700 rounded-tl-sm"
                            : "bg-white text-gray-800 border border-gray-200 shadow-sm rounded-tl-sm"
                      }`}
                    >
                      {msg.content}
                    </div>
                    <span className="text-[10px] text-gray-400 px-1">
                      {formatTime(msg.timestamp)}
                    </span>
                  </div>
                </motion.div>
              ))}

              {/* Loading dots */}
              {isLoading && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex gap-2.5 items-center"
                >
                  <div className="w-7 h-7 rounded-full bg-[#04445F] flex items-center justify-center flex-shrink-0">
                    <Sparkles size={13} className="text-white" />
                  </div>
                  <div
                    className={`px-4 py-3 rounded-2xl rounded-tl-sm border ${
                      isDarkMode
                        ? "bg-gray-800 border-gray-700"
                        : "bg-white border-gray-200 shadow-sm"
                    }`}
                  >
                    <div className="flex gap-1 items-center h-4">
                      {[0, 1, 2].map((i) => (
                        <motion.span
                          key={i}
                          animate={{ y: [0, -4, 0] }}
                          transition={{
                            duration: 0.6,
                            repeat: Infinity,
                            delay: i * 0.15,
                          }}
                          className="w-1.5 h-1.5 rounded-full bg-[#04445F] opacity-60 block"
                        />
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Suggestions (first message only) */}
            {!hasMessages && (
              <div
                className={`px-3 py-2 flex gap-1.5 flex-wrap border-t flex-shrink-0 ${
                  isDarkMode
                    ? "border-gray-700 bg-gray-900"
                    : "border-gray-100 bg-white"
                }`}
              >
                {SUGGESTIONS.map((s) => (
                  <button
                    key={s}
                    onClick={() => sendMessage(s)}
                    className={`text-[10px] px-2.5 py-1.5 rounded-full border font-medium transition-all hover:scale-105 ${
                      isDarkMode
                        ? "border-gray-600 text-gray-400 hover:border-[#04445F] hover:text-[#04445F] hover:bg-[#04445F]/10"
                        : "border-gray-200 text-gray-500 hover:border-[#04445F] hover:text-[#04445F] hover:bg-[#04445F]/5"
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            )}

            {/* Input */}
            <div
              className={`px-3 py-3 border-t flex gap-2 flex-shrink-0 ${
                isDarkMode
                  ? "border-gray-700 bg-gray-900"
                  : "border-gray-100 bg-white"
              }`}
            >
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask about sponsorships..."
                className={`flex-1 px-3.5 py-2 rounded-xl text-sm outline-none border transition-all ${
                  isDarkMode
                    ? "bg-gray-800 border-gray-600 text-gray-200 placeholder-gray-500 focus:border-[#04445F] focus:ring-1 focus:ring-[#04445F]/30"
                    : "bg-gray-50 border-gray-200 text-gray-800 placeholder-gray-400 focus:border-[#04445F] focus:ring-1 focus:ring-[#04445F]/20 focus:bg-white"
                }`}
              />
              <button
                onClick={() => sendMessage()}
                disabled={!input.trim() || isLoading}
                className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 transition-all ${
                  input.trim() && !isLoading
                    ? "bg-[#04445F] hover:bg-[#03364D] text-white shadow-sm hover:shadow-md active:scale-95"
                    : "bg-gray-200 text-gray-400 cursor-not-allowed dark:bg-gray-700"
                }`}
              >
                {isLoading ? (
                  <Loader2 size={15} className="animate-spin" />
                ) : (
                  <Send size={15} />
                )}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Toggle Button ── */}
      <motion.button
        onClick={() => setIsOpen((prev) => !prev)}
        whileTap={{ scale: 0.92 }}
        className="relative w-14 h-14 rounded-2xl flex items-center justify-center shadow-lg transition-all duration-300"
        style={{
          background: "linear-gradient(135deg, #04445F 0%, #06657A 100%)",
          opacity: isOpen ? 1 : 0.55,
        }}
        onMouseEnter={(e) => {
          if (!isOpen) (e.currentTarget as HTMLElement).style.opacity = "1";
        }}
        onMouseLeave={(e) => {
          if (!isOpen) (e.currentTarget as HTMLElement).style.opacity = "0.55";
        }}
      >
        <AnimatePresence mode="wait">
          {isOpen ? (
            <motion.div
              key="close"
              initial={{ rotate: -90, opacity: 0 }}
              animate={{ rotate: 0, opacity: 1 }}
              exit={{ rotate: 90, opacity: 0 }}
              transition={{ duration: 0.15 }}
            >
              <X size={22} className="text-white" />
            </motion.div>
          ) : (
            <motion.div
              key="open"
              initial={{ rotate: 90, opacity: 0 }}
              animate={{ rotate: 0, opacity: 1 }}
              exit={{ rotate: -90, opacity: 0 }}
              transition={{ duration: 0.15 }}
            >
              <Sparkles size={22} className="text-white" />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Unread pulse */}
        {!isOpen && (
          <span className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full bg-emerald-400 border-2 border-white">
            <span className="absolute inset-0 rounded-full bg-emerald-400 animate-ping opacity-60" />
          </span>
        )}
      </motion.button>
    </div>
  );
};

export default LinkaraAIWidget;