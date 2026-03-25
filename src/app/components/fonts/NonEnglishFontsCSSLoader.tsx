import { useState, useEffect } from "react";
import dynamic from "next/dynamic";
import { getAllFontFamiliesToLoad } from "components/fonts/lib";

const FontsZhCSR = dynamic(() => import("components/fonts/FontsZh"), {
  ssr: false,
});

const LOCAL_STORAGE_KEY = "open-resume-state";

/**
 * Empty component to lazy load non-english fonts CSS conditionally
 */
export const NonEnglishFontsCSSLazyLoader = () => {
  const [shouldLoadFontsZh, setShouldLoadFontsZh] = useState(false);

  useEffect(() => {
    const fontsToLoad = getAllFontFamiliesToLoad();

    // Check if user selected NotoSansSC in settings
    try {
      const stored = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (stored) {
        const state = JSON.parse(stored);
        if (state.settings?.fontFamily === "NotoSansSC") {
          setShouldLoadFontsZh(true);
          return;
        }
      }
    } catch (e) {}

    // Otherwise check browser preference
    if (fontsToLoad.includes("NotoSansSC")) {
      setShouldLoadFontsZh(true);
    }
  }, []);

  return <>{shouldLoadFontsZh && <FontsZhCSR />}</>;
};
