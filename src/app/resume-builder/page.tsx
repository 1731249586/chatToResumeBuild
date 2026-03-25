"use client";
import { useState } from "react";
import { Provider } from "react-redux";
import { store } from "lib/redux/store";
import { ResumeForm } from "components/ResumeForm";
import { ChatForm } from "components/ChatForm";
import { Resume } from "components/Resume";
import { PersistStore } from "components/PersistStore";

export default function Create() {
  const [isChatMode, setIsChatMode] = useState(true);
  const [showPreview, setShowPreview] = useState(false);

  return (
    <Provider store={store}>
      <PersistStore />
      <main className="relative h-full w-full overflow-hidden bg-gray-50">
        {/* Mode Toggle - Hidden on mobile when chat mode and no preview */}
        <div className="absolute left-0 top-[20%] z-10 hidden flex-col rounded-none bg-white shadow-md md:flex">
          <button
            onClick={() => setShowPreview(!showPreview)}
            className={`group relative flex h-24 w-6 cursor-pointer items-center justify-center transition-colors lg:hidden ${
              showPreview
                ? "bg-blue-500 text-white"
                : "text-gray-600 hover:bg-gray-100"
            }`}
          >
            <span className="writing-mode-vertical text-xs font-medium tracking-widest">
              预览简历
            </span>
          </button>
          <button
            onClick={() => { setIsChatMode(true); setShowPreview(false); }}
            className={`group relative flex h-24 w-6 cursor-pointer items-center justify-center transition-colors ${
              isChatMode && !showPreview
                ? "bg-blue-500 text-white"
                : "text-gray-600 hover:bg-gray-100"
            }`}
          >
            <span className="writing-mode-vertical text-xs font-medium tracking-widest">
              AI 对话
            </span>
          </button>
          <button
            onClick={() => { setIsChatMode(false); setShowPreview(false); }}
            className={`group relative flex h-24 w-6 cursor-pointer items-center justify-center transition-colors ${
              !isChatMode && !showPreview
                ? "bg-blue-500 text-white"
                : "text-gray-600 hover:bg-gray-100"
            }`}
          >
            <span className="writing-mode-vertical text-xs font-medium tracking-widest">
              手动填写
            </span>
          </button>
        </div>

        {/* Mobile Toggle - Only show on mobile */}
        <div className="absolute left-0 top-[20%] z-10 flex flex-col rounded-none bg-white shadow-md md:hidden">
          <button
            onClick={() => setShowPreview(!showPreview)}
            className={`group relative flex h-24 w-6 cursor-pointer items-center justify-center transition-colors ${
              showPreview
                ? "bg-blue-500 text-white"
                : "text-gray-600 hover:bg-gray-100"
            }`}
          >
            <span className="writing-mode-vertical text-xs font-medium tracking-widest">
              预览简历
            </span>
          </button>
          <button
            onClick={() => { setIsChatMode(true); setShowPreview(false); }}
            className={`group relative flex h-24 w-6 cursor-pointer items-center justify-center transition-colors ${
              isChatMode && !showPreview
                ? "bg-blue-500 text-white"
                : "text-gray-600 hover:bg-gray-100"
            }`}
          >
            <span className="writing-mode-vertical text-xs font-medium tracking-widest">
              AI 对话
            </span>
          </button>
          <button
            onClick={() => { setIsChatMode(false); setShowPreview(false); }}
            className={`group relative flex h-24 w-6 cursor-pointer items-center justify-center transition-colors ${
              !isChatMode && !showPreview
                ? "bg-blue-500 text-white"
                : "text-gray-600 hover:bg-gray-100"
            }`}
          >
            <span className="writing-mode-vertical text-xs font-medium tracking-widest">
              手动填写
            </span>
          </button>
        </div>

        {/* Content */}
        <div className="grid h-full grid-cols-1 md:grid-cols-6">
          {/* Left Panel - Chat or Form */}
          <div className={`h-full md:col-span-3 ${showPreview ? "hidden md:block" : "block"}`}>
            {isChatMode ? <ChatForm /> : <ResumeForm />}
          </div>
          {/* Right Panel - Preview */}
          <div className={`h-full md:col-span-3 ${showPreview ? "block" : "hidden md:block"}`}>
            <Resume />
          </div>
        </div>
      </main>
    </Provider>
  );
}
