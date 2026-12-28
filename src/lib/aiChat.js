// Opens the AI chat in the support tray from anywhere on the site.
export const AI_CHAT_EVENT = "goju:open-ai-chat";
export const openAiChat = () => window.dispatchEvent(new Event(AI_CHAT_EVENT));
