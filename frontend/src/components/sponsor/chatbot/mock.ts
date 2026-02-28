// Mock bot replies — picked randomly to simulate a simple AI assistant
export const MOCK_BOT_REPLIES: string[] = [
    "Got it — how can I help you further?",
    "That's a great question! Let me think about that.",
    "Sure thing! I'm here to assist you with anything you need.",
    "Thanks for reaching out! Could you give me a bit more detail?",
    "Interesting! Here's what I can suggest based on that.",
    "Absolutely, I can help with that. What else would you like to know?",
    "I understand. Let me see what I can do for you.",
    "Good point! Here's my take on it.",
];

/**
 * Returns a random mock reply after a realistic delay (600–900ms).
 */
export function getMockReply(): Promise<string> {
    const delay = 600 + Math.random() * 300; // 600–900 ms
    const reply =
        MOCK_BOT_REPLIES[Math.floor(Math.random() * MOCK_BOT_REPLIES.length)];
    return new Promise((resolve) => setTimeout(() => resolve(reply), delay));
}
