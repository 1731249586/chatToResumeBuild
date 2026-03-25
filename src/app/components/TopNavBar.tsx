"use client";
import { usePathname } from "next/navigation";
import { useState, useRef } from "react";
import Link from "next/link";
import { cx } from "lib/cx";

const logoSrc = "/logo.svg";

export const TopNavBar = () => {
  const pathName = usePathname();
  const isHomePage = pathName === "/";
  const [showFeedback, setShowFeedback] = useState(false);
  const [showContact, setShowContact] = useState(false);
  const [feedbackText, setFeedbackText] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleSubmitFeedback = async () => {
    if (!feedbackText.trim() || isSubmitting) return;

    setIsSubmitting(true);
    try {
      await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: feedbackText }),
      });
      setFeedbackText("");
      setShowFeedback(false);
    } catch (error) {
      console.error("反馈失败:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    setShowFeedback(false);
    setShowContact(false);
    setFeedbackText("");
  };

  return (
    <>
      <header
        aria-label="Site Header"
        className={cx(
          "relative z-50 flex h-[var(--top-nav-bar-height)] items-center border-b-2 border-gray-100 px-3 lg:px-12",
          isHomePage && "bg-gray-100"
        )}
      >
        <div className="flex h-10 w-full items-center justify-between">
          <Link href="/" className="flex items-center">
            <span className="sr-only">OneResume</span>
            <img
              src={logoSrc}
              alt="OpenResume Logo"
              className="h-[72px] w-auto"
            />
          </Link>
          <nav
            aria-label="Site Nav Bar"
            className="flex items-center gap-2 text-sm font-medium"
          >
            <div
              className="cursor-pointer rounded-md px-1.5 py-2 text-gray-500 hover:bg-gray-100 lg:px-4"
              onClick={() => { (document.activeElement as HTMLElement)?.blur(); setShowFeedback(true); }}
            >
              问题反馈
            </div>
            <div
              className="cursor-pointer rounded-md px-1.5 py-2 text-gray-500 hover:bg-gray-100 lg:px-4"
              onClick={() => { (document.activeElement as HTMLElement)?.blur(); setShowContact(true); }}
            >
              联系我们
            </div>
          </nav>
        </div>
      </header>

      {/* 反馈弹窗 */}
      {showFeedback && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50" onClick={handleClose}>
          <div className="w-full max-w-lg rounded-lg bg-white p-6 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <h2 className="mb-4 text-lg font-medium">问题反馈</h2>
            <textarea
              ref={textareaRef}
              className="w-full rounded-lg border border-gray-300 p-3 focus:border-blue-500 focus:outline-none"
              rows={6}
              placeholder="请描述您遇到的问题或建议..."
              value={feedbackText}
              onChange={(e) => setFeedbackText(e.target.value)}
            />
            <div className="mt-4 flex justify-end gap-2">
              <button
                onClick={handleClose}
                className="rounded-lg px-4 py-2 text-gray-600 hover:bg-gray-100"
              >
                取消
              </button>
              <button
                onClick={handleSubmitFeedback}
                disabled={!feedbackText.trim() || isSubmitting}
                className="rounded-lg bg-blue-500 px-4 py-2 text-white hover:bg-blue-600 disabled:bg-gray-300"
              >
                {isSubmitting ? "提交中..." : "反馈"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 联系我们弹窗 */}
      {showContact && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50" onClick={handleClose}>
          <div className="rounded-lg bg-white p-6 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <img
              src="/wechat-qrcode.jpg"
              alt="微信二维码"
              width={300}
              height={300}
              className="rounded-lg border-4 border-white shadow-xl"
            />
          </div>
        </div>
      )}
    </>
  );
};
