export type MessageRole = "user" | "bot";

export interface ChatMessage {
    id: string;
    role: MessageRole;
    text: string;
    timestamp: Date;
}

export type ChatStatus = "idle" | "typing" | "sending";
