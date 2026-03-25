"use client";
import { useEffect } from "react";
import { store } from "lib/redux/store";
import {
  loadStateFromLocalStorage,
  saveStateToLocalStorage,
} from "lib/redux/local-storage";
import {
  initialResumeState,
  setResume,
} from "lib/redux/resumeSlice";
import {
  initialSettings,
  setSettings,
  type Settings,
} from "lib/redux/settingsSlice";
import { deepMerge } from "lib/deep-merge";
import type { Resume } from "lib/redux/types";

/**
 * This component persists the Redux store to localStorage
 * It is always mounted regardless of which mode (Chat or Manual) is active
 */
export const PersistStore = () => {
  useEffect(() => {
    // Load initial state from localStorage
    const state = loadStateFromLocalStorage();
    if (state) {
      if (state.resume) {
        const mergedResumeState = deepMerge(
          initialResumeState,
          state.resume
        ) as Resume;
        store.dispatch(setResume(mergedResumeState));
      }
      if (state.settings) {
        const mergedSettingsState = deepMerge(
          initialSettings,
          state.settings
        ) as Settings;
        store.dispatch(setSettings(mergedSettingsState));
      }
    }

    // Subscribe to store changes and save to localStorage
    const unsubscribe = store.subscribe(() => {
      saveStateToLocalStorage(store.getState());
    });

    return unsubscribe;
  }, []);

  return null;
};
