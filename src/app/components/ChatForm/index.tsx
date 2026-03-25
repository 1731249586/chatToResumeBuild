"use client";
import { useState, useRef, useEffect } from "react";
import ReactMarkdown from "react-markdown";
import { useAppDispatch } from "lib/redux/hooks";
import { setResume, initialResumeState } from "lib/redux/resumeSlice";
import {
  loadChatMessagesFromLocalStorage,
  saveChatMessagesToLocalStorage,
  type ChatMessage,
} from "lib/redux/local-storage";

const CHAT_MESSAGES_KEY = "open-resume-chat-messages";

export const ChatForm = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isHydrated, setIsHydrated] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const dispatch = useAppDispatch();

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    setMessages(loadChatMessagesFromLocalStorage());
    setIsHydrated(true);
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    if (isHydrated) {
      saveChatMessagesToLocalStorage(messages);
    }
  }, [messages, isHydrated]);

  // Focus input when loading ends
  useEffect(() => {
    if (!isLoading && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isLoading]);

  // Send initial greeting message when chat is empty
  useEffect(() => {
    if (isHydrated && messages.length === 0) {
      setMessages([{
        role: "assistant",
        msg: "你好！我叫鬼鬼，是一位专业的简历规划设计师。我可以帮助你创建或整理简历信息。那么让我们开始，请问你叫什么名字，地址是哪，联系电话是多少？想找什么类型的工作？",
      }]);
    }
  }, [isHydrated]);

  const handleRestart = async () => {
    localStorage.removeItem(CHAT_MESSAGES_KEY);
    setMessages([]);
    dispatch(setResume(initialResumeState));
    // Send initial greeting after clearing
    setMessages([{
      role: "assistant",
      msg: "你好！我叫鬼鬼，是一位专业的简历规划设计师。我可以帮助你创建或整理简历信息。那么让我们开始，请问你叫什么名字，地址是哪，联系电话是多少？想找什么类型的工作？",
    }]);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage: ChatMessage = { role: "user", msg: input };

    // Capture current messages for API call
    const currentMessages = [...messages, userMessage];

    setMessages(currentMessages);
    setInput("");
    setIsLoading(true);
    setError(null);

    try {
      const requestBody = { messages: currentMessages };

      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(requestBody),
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error("API error response:", errorText);
        throw new Error("API请求失败");
      }

      const data = await response.json();
      const assistantMessage: ChatMessage = {
        role: "assistant",
        msg: data.msg || data.content || "",
        json: data.json,
      };
      setMessages((prev) => [...prev, assistantMessage]);

      // Update resume if json data is provided
      if (data.json) {
        dispatch(setResume(data.json));
      }
    } catch (err) {
      console.error("Chat error:", err);
      setError(err instanceof Error ? err.message : "发送失败");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex h-screen flex-col bg-gray-100 md:h-[calc(100vh-var(--top-nav-bar-height))]">
      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 pb-24 space-y-4 scrollbar-thin scrollbar-track-gray-100 min-h-0 md:pb-4">
        {messages.length === 0 && (
          <div className="flex h-full items-center justify-center">
            <div className="text-center text-gray-500">
              <p className="text-lg">👋 你好！</p>
              <p className="mt-2 text-sm">
                告诉我你的姓名、联系方式、工作经历等信息，<br />
                我会帮你自动生成简历内容
              </p>
              <p className="mt-4 text-xs text-gray-400">
                例如："我叫张三，毕业于某大学，曾在某某公司担任工程师"
              </p>
            </div>
          </div>
        )}

        {messages.map((msg, idx) => (
          <div
            key={idx}
            className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
          >
            <div
              className={`max-w-[80%] rounded-lg px-4 py-2 ${
                msg.role === "user"
                  ? "bg-blue-500 text-white"
                  : "bg-white text-gray-800 shadow ml-4"
              }`}
            >
              <div className="whitespace-pre-wrap text-sm prose prose-sm max-w-none">
                <ReactMarkdown>{msg.msg}</ReactMarkdown>
              </div>
            </div>
          </div>
        ))}

        {isLoading && (
          <div className="flex justify-start">
            <div className="rounded-lg bg-white px-4 py-2 shadow">
              <p className="text-sm text-gray-500">正在思考...</p>
            </div>
          </div>
        )}

        {error && (
          <div className="flex justify-center">
            <div className="rounded-lg bg-red-100 px-4 py-2 text-red-600">
              <p className="text-sm">{error}</p>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <form onSubmit={handleSubmit} className="fixed bottom-0 left-0 right-0 z-50 border-t border-gray-200 bg-white p-4 md:relative">
        <div className="flex gap-2 max-w-3xl mx-auto">
          <input
            type="text"
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="输入内容..."
            className="flex-1 rounded-lg border border-gray-300 px-4 py-2 text-base focus:border-blue-500 focus:outline-none"
            disabled={isLoading}
          />
          <button
            type="submit"
            disabled={isLoading || !input.trim()}
            className="flex-shrink-0 rounded-lg bg-blue-500 px-4 py-2 text-base font-medium text-white hover:bg-blue-600 disabled:bg-gray-300"
          >
            发送
          </button>
          <button
            type="button"
            onClick={handleRestart}
            className="flex-shrink-0 rounded-lg bg-red-500 px-4 py-2 text-base font-medium text-white hover:bg-red-600"
          >
            重新对话
          </button>
        </div>
      </form>
    </div>
  );
};