import type { RootState } from "lib/redux/store";
import type { Resume } from "lib/redux/types";

// Reference: https://dev.to/igorovic/simplest-way-to-persist-redux-state-to-localstorage-e67

const LOCAL_STORAGE_KEY = "open-resume-state";
const CHAT_MESSAGES_KEY = "open-resume-chat-messages";

export interface ChatMessage {
  role: "user" | "assistant";
  msg: string;
  json?: Resume;
}

export const loadStateFromLocalStorage = () => {
  try {
    const stringifiedState = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!stringifiedState) return undefined;
    return JSON.parse(stringifiedState);
  } catch (e) {
    return undefined;
  }
};

export const saveStateToLocalStorage = (state: RootState) => {
  try {
    const stringifiedState = JSON.stringify(state);
    localStorage.setItem(LOCAL_STORAGE_KEY, stringifiedState);
  } catch (e) {
    // Ignore
  }
};

export const getHasUsedAppBefore = () => Boolean(loadStateFromLocalStorage());

export const loadChatMessagesFromLocalStorage = (): ChatMessage[] => {
  try {
    const stringifiedMessages = localStorage.getItem(CHAT_MESSAGES_KEY);
    if (!stringifiedMessages) return [];
    return JSON.parse(stringifiedMessages);
  } catch (e) {
    return [];
  }
};

export const saveChatMessagesToLocalStorage = (messages: ChatMessage[]) => {
  try {
    localStorage.setItem(CHAT_MESSAGES_KEY, JSON.stringify(messages));
  } catch (e) {
    // Ignore
  }
};
