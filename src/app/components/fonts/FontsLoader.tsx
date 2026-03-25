"use client";
import { useEffect } from "react";
import { ENGLISH_FONT_FAMILIES } from "components/fonts/constants";

const LOCAL_STORAGE_KEY = "open-resume-state";

export const FontsLoader = () => {
  const loadFont = (fontFamily: string) => {
    if (fontFamily === "Roboto") return;
    if (!ENGLISH_FONT_FAMILIES.includes(fontFamily as any)) return;
    if (document.getElementById(`font-${fontFamily}`)) return;

    const styleEl = document.createElement("style");
    styleEl.id = `font-${fontFamily}`;
    styleEl.textContent = `@font-face {font-family: "${fontFamily}"; src: url("/fonts/${fontFamily}-Regular.ttf");}
@font-face {font-family: "${fontFamily}"; src: url("/fonts/${fontFamily}-Bold.ttf"); font-weight: bold;}`;
    document.head.appendChild(styleEl);
  };

  useEffect(() => {
    let lastLoadedFont = "";

    const loadFontFromSettings = () => {
      try {
        const stored = localStorage.getItem(LOCAL_STORAGE_KEY);
        if (stored) {
          const state = JSON.parse(stored);
          if (state.settings?.fontFamily && state.settings.fontFamily !== lastLoadedFont) {
            lastLoadedFont = state.settings.fontFamily;
            loadFont(state.settings.fontFamily);
          }
        }
      } catch (e) {}
    };

    loadFontFromSettings();
    const intervalId = setInterval(loadFontFromSettings, 500);

    return () => clearInterval(intervalId);
  }, []);

  return null;
};
