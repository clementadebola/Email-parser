"use client";

import { useEffect } from "react";
import { useAuthStore } from "./store/authStore";

// This is the missing piece: authStore.initialize() sets up Firebase's
// onAuthStateChanged listener, but nothing was ever calling it. Without
// this, `user` stays null and `isInitialized` stays false forever — which
// is exactly the "stuck on Loading..." you're seeing.
export default function Providers({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    const unsubscribe = useAuthStore.getState().initialize();
    return () => {
      if (typeof unsubscribe === "function") unsubscribe();
    };
  }, []);

  return <>{children}</>;
}