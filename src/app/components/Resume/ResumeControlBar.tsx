"use client";
import { useEffect, useState } from "react";
import { useSetDefaultScale } from "components/Resume/hooks";
import {
  MagnifyingGlassIcon,
  ArrowDownTrayIcon,
} from "@heroicons/react/24/outline";
import { usePDF } from "@react-pdf/renderer";
import dynamic from "next/dynamic";

const FONT_CHECK_URLS = [
  "/fonts/Roboto-Regular.ttf",
  "/fonts/NotoSansSC-Regular.ttf",
];

const checkFontsLoaded = (): Promise<boolean> => {
  return new Promise((resolve) => {
    const timeout = setTimeout(() => resolve(false), 2000);
    Promise.all(
      FONT_CHECK_URLS.map(
        (url) =>
          new Promise<void>((res) => {
            fetch(url, { cache: "force-cache" })
              .then((r) => (r.ok ? res() : res()))
              .catch(() => res());
          })
      )
    ).then(() => {
      clearTimeout(timeout);
      resolve(true);
    });
  });
};

const ResumeControlBar = ({
  scale,
  setScale,
  documentSize,
  document,
  fileName,
}: {
  scale: number;
  setScale: (scale: number) => void;
  documentSize: string;
  document: JSX.Element;
  fileName: string;
}) => {
  const { scaleOnResize, setScaleOnResize } = useSetDefaultScale({
    setScale,
    documentSize,
  });

  const [instance, update] = usePDF({ document });
  const [isPreparing, setIsPreparing] = useState(false);

  // Hook to update pdf when document changes
  useEffect(() => {
    update();
  }, [update, document]);

  const handleDownload = async () => {
    const cached = await checkFontsLoaded();
    if (!cached) {
      setIsPreparing(true);
      // Wait for fonts to load (when cache is disabled, fonts need to be re-fetched)
      await new Promise((res) => setTimeout(res, 1500));
      setIsPreparing(false);
    }
    // Trigger download
    const link = window.document.createElement("a");
    link.href = instance.url!;
    link.download = fileName;
    link.click();
  };

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 flex h-[var(--resume-control-bar-height)] items-center justify-center border-t border-gray-200 bg-white px-[var(--resume-padding)] text-gray-600 md:relative md:border-0 md:bg-transparent lg:justify-between">
      <div className="flex items-center gap-2">
        <MagnifyingGlassIcon className="h-5 w-5" aria-hidden="true" />
        <input
          type="range"
          min={0.5}
          max={1.5}
          step={0.01}
          value={scale}
          onChange={(e) => {
            setScaleOnResize(false);
            setScale(Number(e.target.value));
          }}
        />
        <div className="w-10">{`${Math.round(scale * 100)}%`}</div>
        <label className="hidden items-center gap-1 lg:flex">
          <input
            type="checkbox"
            className="mt-0.5 h-4 w-4"
            checked={scaleOnResize}
            onChange={() => setScaleOnResize((prev) => !prev)}
          />
          <span className="select-none">自动缩放</span>
        </label>
      </div>
      <button
        className="ml-1 flex items-center gap-1 rounded-md border border-gray-300 px-3 py-0.5 hover:bg-gray-100 lg:ml-8 disabled:opacity-50"
        onClick={handleDownload}
        disabled={isPreparing || !instance.url}
      >
        <ArrowDownTrayIcon className="h-4 w-4" />
        <span className="whitespace-nowrap">
          {isPreparing ? "准备中..." : "下载简历"}
        </span>
      </button>
    </div>
  );
};

/**
 * Load ResumeControlBar client side since it uses usePDF, which is a web specific API
 */
export const ResumeControlBarCSR = dynamic(
  () => Promise.resolve(ResumeControlBar),
  {
    ssr: false,
  }
);

export const ResumeControlBarBorder = () => (
  <div className="absolute bottom-[var(--resume-control-bar-height)] w-full border-t-2 bg-gray-50" />
);
