"use client";
import { useEffect, useRef } from "react";
import { Font } from "@react-pdf/renderer";
import {
  ENGLISH_FONT_FAMILIES,
  NON_ENGLISH_FONT_FAMILIES,
} from "components/fonts/constants";
import { useAppSelector } from "lib/redux/hooks";
import { selectSettings } from "lib/redux/settingsSlice";

/**
 * Register fonts to React PDF on-demand based on user's font selection.
 * Only registers fonts that are actually selected to reduce initial load.
 */
export const useRegisterReactPDFFont = () => {
  const { fontFamily } = useAppSelector(selectSettings);
  const registeredFontsRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    const fontsToRegister: string[] = [];

    // Always register Roboto as fallback
    if (!registeredFontsRef.current.has("Roboto")) {
      fontsToRegister.push("Roboto");
    }

    // Register selected font if not yet registered
    if (!registeredFontsRef.current.has(fontFamily)) {
      fontsToRegister.push(fontFamily);
    }

    fontsToRegister.forEach((family) => {
      Font.register({
        family: family,
        fonts: [
          { src: `fonts/${family}-Regular.ttf` },
          { src: `fonts/${family}-Bold.ttf`, fontWeight: "bold" },
        ],
      });
      registeredFontsRef.current.add(family);
    });
  }, [fontFamily]);
};

export const useRegisterReactPDFHyphenationCallback = (fontFamily: string) => {
  useEffect(() => {
    if (ENGLISH_FONT_FAMILIES.includes(fontFamily as any)) {
      // Disable hyphenation for English Font Family so the word wraps each line
      // https://github.com/diegomura/react-pdf/issues/311#issuecomment-548301604
      Font.registerHyphenationCallback((word) => [word]);
    } else {
      // React PDF doesn't understand how to wrap non-english word on line break
      // A workaround is to add an empty character after each word
      // Reference https://github.com/diegomura/react-pdf/issues/1568
      Font.registerHyphenationCallback((word) =>
        word
          .split("")
          .map((char) => [char, ""])
          .flat()
      );
    }
  }, [fontFamily]);
};
