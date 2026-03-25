"use client";

/**
 * Suppress ResumePDF development errors.
 * See ResumePDF doc string for context.
 */
if (typeof window !== "undefined") {
  const consoleError = console.error;
  const SUPPRESSED_WARNINGS = [
    "DOCUMENT", "PAGE", "TEXT", "VIEW", "<VIEW", "<TEXT", "<PAGE", "<DOCUMENT",
    "Invalid '' string child"
  ];
  console.error = function filterWarnings(msg, ...args) {
    if (typeof msg === "string" && SUPPRESSED_WARNINGS.some((entry) => msg.includes(entry))) {
      return;
    }
    if (typeof args[0] === "string" && SUPPRESSED_WARNINGS.some((entry) => args[0]?.includes(entry))) {
      return;
    }
    consoleError(msg, ...args);
  };
}

export const SuppressResumePDFErrorMessage = () => {
  return <></>;
};
