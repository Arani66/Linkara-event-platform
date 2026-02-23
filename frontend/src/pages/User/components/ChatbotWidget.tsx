import React, {
    useState,
    useRef,
    useEffect,
    useCallback,
    KeyboardEvent,
} from "react";
import { useTheme } from "../../../App";
import { ChatMessage, ChatStatus } from "./chatbot/types";
import { getMockReply } from "./chatbot/mock";

// ─── Utility ────────────────────────────────────────────────────────────────

function generateId(): string {
    return Math.random().toString(36).slice(2, 10) + Date.now();
}

// ─── Sub-components ─────────────────────────────────────────────────────────

/** Animated three-dot typing indicator */
const TypingIndicator: React.FC = () => (
    <div className="flex items-end gap-1 px-3 py-2 max-w-[80px] rounded-2xl rounded-bl-none bg-gray-200 dark:bg-gray-700">
        {[0, 1, 2].map((i) => (
            <span
                key={i}
                className="w-2 h-2 rounded-full bg-gray-400 dark:bg-gray-400 animate-bounce"
                style={{ animationDelay: `${i * 0.15}s`, animationDuration: "0.8s" }}
            />
        ))}
    </div>
);

interface BubbleProps {
    message: ChatMessage;
    isDarkMode: boolean;
}

const MessageBubble: React.FC<BubbleProps> = ({ message, isDarkMode }) => {
    const isUser = message.role === "user";
    return (
        <div className={`flex w-full ${isUser ? "justify-end" : "justify-start"}`}>
            {/* Bot avatar */}
            {!isUser && (
                <div className="flex-shrink-0 mr-2 mt-auto">
                    <div
                        className="w-7 h-7 rounded-full flex items-center justify-center text-white text-xs font-bold"
                        style={{ background: "#04445F" }}
                    >
                        AI
                    </div>
                </div>
            )}

            <div
                className={`max-w-[75%] px-4 py-2.5 rounded-2xl text-sm leading-relaxed break-words
          ${isUser
                        ? "rounded-br-none text-white"
                        : isDarkMode
                            ? "bg-gray-700 text-gray-100 rounded-bl-none"
                            : "bg-gray-100 text-gray-800 rounded-bl-none"
                    }`}
                style={isUser ? { background: "#04445F" } : undefined}
            >
                {message.text}
            </div>
        </div>
    );
};

// ─── Main Widget ─────────────────────────────────────────────────────────────

const ChatbotWidget: React.FC = () => {
    const { isDarkMode } = useTheme();

    // Widget open/close
    const [isOpen, setIsOpen] = useState(false);

    // Chat state
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [inputText, setInputText] = useState("");
    const [status, setStatus] = useState<ChatStatus>("idle");

    // Refs
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const textareaRef = useRef<HTMLTextAreaElement>(null);

    // ── Auto-scroll to newest message ──────────────────────────────────────
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages, status]);

    // ── Auto-grow textarea ─────────────────────────────────────────────────
    useEffect(() => {
        if (!textareaRef.current) return;
        textareaRef.current.style.height = "auto";
        textareaRef.current.style.height = `${Math.min(
            textareaRef.current.scrollHeight,
            120 // max ~5 lines
        )}px`;
    }, [inputText]);

    // ── Focus textarea when popup opens ────────────────────────────────────
    useEffect(() => {
        if (isOpen) {
            setTimeout(() => textareaRef.current?.focus(), 150);
        }
    }, [isOpen]);

    // ── Send message ────────────────────────────────────────────────────────
    const handleSend = useCallback(async () => {
        const trimmed = inputText.trim();
        if (!trimmed || status !== "idle") return;

        // Add user message
        const userMsg: ChatMessage = {
            id: generateId(),
            role: "user",
            text: trimmed,
            timestamp: new Date(),
        };

        setMessages((prev) => [...prev, userMsg]);
        setInputText("");
        setStatus("typing");

        try {
            const reply = await getMockReply();

            const botMsg: ChatMessage = {
                id: generateId(),
                role: "bot",
                text: reply,
                timestamp: new Date(),
            };

            setMessages((prev) => [...prev, botMsg]);
        } finally {
            setStatus("idle");
        }
    }, [inputText, status]);

    // ── Enter to send, Shift+Enter for newline ──────────────────────────────
    const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    };

    // ── Derived ────────────────────────────────────────────────────────────
    const isSending = status !== "idle";
    const isEmpty = messages.length === 0 && status === "idle";

    // ── Theme tokens ───────────────────────────────────────────────────────
    const popupBg = isDarkMode ? "bg-gray-900 text-gray-100" : "bg-white text-gray-900";
    const headerBg = isDarkMode ? "bg-gray-800" : "";
    const borderColor = isDarkMode ? "border-gray-700" : "border-gray-200";
    const inputBg = isDarkMode ? "bg-gray-800 text-gray-100 placeholder-gray-500" : "bg-gray-50 text-gray-800 placeholder-gray-400";

    return (
        <>
            {/* ── Chat Popup ─────────────────────────────────────────────────── */}
            <div
                role="dialog"
                aria-label="AI Assistant chat"
                aria-modal="true"
                className={`
          fixed z-50 bottom-24 right-4 sm:right-6
          w-[calc(100vw-2rem)] sm:w-[380px] md:w-[400px]
          max-w-[420px]
          rounded-2xl shadow-2xl border ${borderColor} ${popupBg}
          flex flex-col overflow-hidden
          transition-all duration-300 ease-in-out
          ${isOpen
                        ? "opacity-100 translate-y-0 pointer-events-auto"
                        : "opacity-0 translate-y-4 pointer-events-none"
                    }
        `}
                style={{ height: "min(560px, calc(100vh - 120px))" }}
            >
                {/* Header */}
                <div
                    className={`flex items-center justify-between px-4 py-3 flex-shrink-0 ${headerBg}`}
                    style={!isDarkMode ? { background: "#04445F" } : undefined}
                >
                    <div className="flex items-center gap-2.5">
                        {/* Animated pulse dot */}
                        <span className="relative flex h-3 w-3">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" />
                            <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500" />
                        </span>
                        <div>
                            <p className="text-sm font-semibold text-white leading-tight">AI Assistant</p>
                            <p className="text-[10px] text-blue-100 leading-tight">Always here to help</p>
                        </div>
                    </div>
                    <button
                        onClick={() => setIsOpen(false)}
                        aria-label="Close chat"
                        className="w-7 h-7 flex items-center justify-center rounded-full text-white/70 hover:text-white hover:bg-white/10 transition-colors"
                    >
                        {/* X icon */}
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                            <line x1="18" y1="6" x2="6" y2="18" />
                            <line x1="6" y1="6" x2="18" y2="18" />
                        </svg>
                    </button>
                </div>

                {/* Messages area */}
                <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3 scroll-smooth">
                    {isEmpty && (
                        <div className="flex flex-col items-center justify-center h-full gap-3 text-center px-4">
                            <div
                                className="w-14 h-14 rounded-full flex items-center justify-center text-white text-lg font-bold shadow-md"
                                style={{ background: "#04445F" }}
                            >
                                AI
                            </div>
                            <p className={`text-sm font-medium ${isDarkMode ? "text-gray-200" : "text-gray-700"}`}>
                                Hi there! 👋
                            </p>
                            <p className={`text-xs ${isDarkMode ? "text-gray-400" : "text-gray-500"}`}>
                                Ask me anything about events, communities, or sponsorships.
                            </p>
                        </div>
                    )}

                    {messages.map((msg) => (
                        <MessageBubble key={msg.id} message={msg} isDarkMode={isDarkMode} />
                    ))}

                    {/* Typing indicator */}
                    {status === "typing" && (
                        <div className="flex justify-start">
                            <div className="flex-shrink-0 mr-2 mt-auto">
                                <div
                                    className="w-7 h-7 rounded-full flex items-center justify-center text-white text-xs font-bold"
                                    style={{ background: "#04445F" }}
                                >
                                    AI
                                </div>
                            </div>
                            <TypingIndicator />
                        </div>
                    )}

                    <div ref={messagesEndRef} />
                </div>

                {/* Divider */}
                <div className={`border-t ${borderColor}`} />

                {/* Input area */}
                <div className={`flex items-end gap-2 px-3 py-3 flex-shrink-0`}>
                    <textarea
                        ref={textareaRef}
                        value={inputText}
                        onChange={(e) => setInputText(e.target.value)}
                        onKeyDown={handleKeyDown}
                        placeholder="Type a message… (Enter to send)"
                        rows={1}
                        disabled={isSending}
                        aria-label="Chat message input"
                        className={`
              flex-1 resize-none rounded-xl border ${borderColor} ${inputBg}
              px-3 py-2.5 text-sm outline-none
              focus:ring-2 focus:ring-[#04445F]/40 focus:border-[#04445F]
              transition-colors disabled:opacity-50
            `}
                        style={{ minHeight: "40px", maxHeight: "120px" }}
                    />
                    <button
                        onClick={handleSend}
                        disabled={!inputText.trim() || isSending}
                        aria-label="Send message"
                        className={`
              flex-shrink-0 w-10 h-10 rounded-xl flex items-center justify-center
              text-white transition-all duration-200
              ${!inputText.trim() || isSending
                                ? "opacity-40 cursor-not-allowed"
                                : "hover:brightness-90 active:scale-95"
                            }
            `}
                        style={{ background: "#04445F" }}
                    >
                        {/* Send icon */}
                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <line x1="22" y1="2" x2="11" y2="13" />
                            <polygon points="22 2 15 22 11 13 2 9 22 2" />
                        </svg>
                    </button>
                </div>

                {/* Footer hint */}
                <p className={`text-center text-[10px] pb-2 ${isDarkMode ? "text-gray-600" : "text-gray-400"}`}>
                    Shift+Enter for new line · Enter to send
                </p>
            </div>

            {/* ── Floating Action Button ─────────────────────────────────────── */}
            <button
                onClick={() => setIsOpen((prev) => !prev)}
                aria-label={isOpen ? "Close AI Assistant chat" : "Open AI Assistant chat"}
                aria-expanded={isOpen}
                className={`
          fixed z-50 bottom-5 right-4 sm:right-6
          w-14 h-14 rounded-full shadow-xl
          flex items-center justify-center text-white
          transition-all duration-300 ease-in-out
          hover:brightness-90 active:scale-95
          focus:outline-none focus:ring-4 focus:ring-[#04445F]/30
          ${isOpen ? "rotate-[360deg]" : "rotate-0"}
        `}
                style={{ background: "#04445F" }}
            >
                {/* AI Robot head icon */}
                <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="28"
                    height="28"
                    viewBox="0 0 64 64"
                    fill="none"
                    className="transition-transform duration-300"
                    style={{ transform: isOpen ? "scale(0.85)" : "scale(1)" }}
                >
                    {/* Antenna */}
                    <line x1="32" y1="6" x2="32" y2="14" stroke="white" strokeWidth="2.5" strokeLinecap="round" />
                    <circle cx="32" cy="5" r="2.5" fill="white" />
                    {/* Head */}
                    <rect x="10" y="14" width="44" height="34" rx="7" ry="7" fill="white" fillOpacity="0.15" stroke="white" strokeWidth="2.5" />
                    {/* Eyes */}
                    <circle cx="22" cy="28" r="4" fill="white" />
                    <circle cx="42" cy="28" r="4" fill="white" />
                    <circle cx="23" cy="27" r="1.5" fill="#04445F" />
                    <circle cx="43" cy="27" r="1.5" fill="#04445F" />
                    {/* Mouth / grille */}
                    <rect x="19" y="37" width="26" height="5" rx="2.5" fill="white" fillOpacity="0.4" stroke="white" strokeWidth="1.5" />
                    <line x1="26" y1="37" x2="26" y2="42" stroke="white" strokeWidth="1.2" />
                    <line x1="32" y1="37" x2="32" y2="42" stroke="white" strokeWidth="1.2" />
                    <line x1="38" y1="37" x2="38" y2="42" stroke="white" strokeWidth="1.2" />
                    {/* Ear nubs */}
                    <rect x="5" y="24" width="5" height="10" rx="2" fill="white" fillOpacity="0.5" />
                    <rect x="54" y="24" width="5" height="10" rx="2" fill="white" fillOpacity="0.5" />
                </svg>

                {/* Unread badge (visible when closed and messages exist) */}
                {!isOpen && messages.length > 0 && (
                    <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-red-500 text-white text-[9px] flex items-center justify-center font-bold">
                        {messages.filter((m) => m.role === "bot").length}
                    </span>
                )}
            </button>
        </>
    );
};

export default ChatbotWidget;
