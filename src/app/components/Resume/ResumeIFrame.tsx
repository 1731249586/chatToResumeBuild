"use client";
import { useMemo } from "react";
import Frame from "react-frame-component";
import {
  A4_HEIGHT_PX,
  A4_WIDTH_PX,
  A4_WIDTH_PT,
  LETTER_HEIGHT_PX,
  LETTER_WIDTH_PX,
  LETTER_WIDTH_PT,
} from "lib/constants";
import dynamic from "next/dynamic";
import { ENGLISH_FONT_FAMILIES } from "components/fonts/constants";

/**
 * Get fontFamily from localStorage directly (avoids Redux Provider requirement)
 */
const getFontFamilyFromStorage = (): string => {
  try {
    const stored = localStorage.getItem("persist:root");
    if (stored) {
      const parsed = JSON.parse(stored);
      if (parsed.settings) {
        const settings = JSON.parse(parsed.settings);
        if (settings.fontFamily) return settings.fontFamily;
      }
    }
  } catch (e) {
    // Ignore parse errors
  }
  return "Roboto"; // Default
};

/**
 * Generate @font-face CSS for specific fonts only
 */
const generateFontFaces = (fonts: string[]): string => {
  return fonts
    .filter((font) => ENGLISH_FONT_FAMILIES.includes(font as any))
    .map(
      (font) => `@font-face {font-family: "${font}"; src: url("/fonts/${font}-Regular.ttf");}
@font-face {font-family: "${font}"; src: url("/fonts/${font}-Bold.ttf"); font-weight: bold;}`
    )
    .join("");
};

/**
 * Generate preload links for specific fonts
 */
const generatePreloadLinks = (fonts: string[]): string => {
  return fonts
    .filter((font) => ENGLISH_FONT_FAMILIES.includes(font as any))
    .map(
      (font) => `<link rel="preload" as="font" href="/fonts/${font}-Regular.ttf" type="font/ttf" crossorigin="anonymous">
<link rel="preload" as="font" href="/fonts/${font}-Bold.ttf" type="font/ttf" crossorigin="anonymous">`
    )
    .join("");
};

const getIframeInitialContent = (
  isA4: boolean,
  fontFamily: string,
  preloadFonts: string[]
) => {
  const width = isA4 ? A4_WIDTH_PT : LETTER_WIDTH_PT;

  // Always include Roboto as fallback, plus the selected font
  const fontsToLoad = ["Roboto", fontFamily].filter(
    (f, i, arr) => arr.indexOf(f) === i && ENGLISH_FONT_FAMILIES.includes(f as any)
  );

  const preloadLinks = generatePreloadLinks(preloadFonts.length > 0 ? preloadFonts : fontsToLoad);
  const fontFaces = generateFontFaces(preloadFonts.length > 0 ? preloadFonts : fontsToLoad);

  return `<!DOCTYPE html>
<html>
  <head>
    ${preloadLinks}
    <style>
      ${fontFaces}
      body {
        user-select: none;
        -webkit-user-select: none;
        -moz-user-select: none;
        -ms-user-select: none;
        margin: 0;
        padding: 0;
      }
    </style>
  </head>
  <body style='width: ${width}pt; margin: 0; padding: 0; -webkit-text-size-adjust:none;'>
    <div></div>
  </body>
</html>`;
};

/**
 * Iframe is used here for style isolation, since react pdf uses pt unit.
 * It creates a sandbox document body that uses letter/A4 pt size as width.
 */
const ResumeIframe = ({
  documentSize,
  scale,
  children,
  enablePDFViewer = false,
  fontFamily: propFontFamily,
}: {
  documentSize: string;
  scale: number;
  children: React.ReactNode;
  enablePDFViewer?: boolean;
  fontFamily?: string;
}) => {
  const isA4 = documentSize === "A4";
  // Use prop if provided, otherwise get from localStorage
  const fontFamily = propFontFamily || getFontFamilyFromStorage();

  // Preload fonts on the parent page (Robust for iframe communication)
  const preloadFonts = useMemo(() => {
    const fonts = new Set<string>(["Roboto"]);
    if (fontFamily && ENGLISH_FONT_FAMILIES.includes(fontFamily as any)) {
      fonts.add(fontFamily);
    }
    return Array.from(fonts);
  }, [fontFamily]);

  const iframeInitialContent = useMemo(
    () => getIframeInitialContent(isA4, fontFamily, preloadFonts),
    [isA4, fontFamily, preloadFonts]
  );

  if (enablePDFViewer) {
    return (
      <DynamicPDFViewer className="h-full w-full">
        {children as any}
      </DynamicPDFViewer>
    );
  }
  const width = isA4 ? A4_WIDTH_PX : LETTER_WIDTH_PX;
  const height = isA4 ? A4_HEIGHT_PX : LETTER_HEIGHT_PX;

  return (
    <div
      style={{
        maxWidth: `${width * scale}px`,
        maxHeight: `${height * scale}px`,
      }}
    >
      {/* There is an outer div and an inner div here. The inner div sets the iframe width and uses transform scale to zoom in/out the resume iframe.
        While zooming out or scaling down via transform, the element appears smaller but still occupies the same width/height. Therefore, we use the
        outer div to restrict the max width & height proportionally */}
      <div
        style={{
          width: `${width}px`,
          height: `${height}px`,
          transform: `scale(${scale})`,
        }}
        className={`origin-top-left bg-white shadow-lg`}
      >
        <Frame
          style={{ width: "100%", height: "100%" }}
          initialContent={iframeInitialContent}
          // key is used to force component to re-mount when document size or font changes
          key={`${isA4 ? "A4" : "LETTER"}-${fontFamily}`}
        >
          {children}
        </Frame>
      </div>
    </div>
  );
};

/**
 * Load iframe client side since iframe can't be SSR
 */
export const ResumeIframeCSR = dynamic(() => Promise.resolve(ResumeIframe), {
  ssr: false,
});

// PDFViewer is only used for debugging. Its size is quite large, so we make it dynamic import
const DynamicPDFViewer = dynamic(
  () => import("@react-pdf/renderer").then((module) => module.PDFViewer),
  {
    ssr: false,
  }
);
