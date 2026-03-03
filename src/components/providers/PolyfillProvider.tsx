"use client";

import { useEffect } from "react";

declare global {
  interface Window {
    global?: typeof globalThis;
    Buffer?: typeof import("buffer").Buffer;
    process?: NodeJS.Process;
  }
}

export function PolyfillProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    if (typeof window === "undefined") return;
    (window as Window).global = window;
    if (typeof (window as Window).Buffer === "undefined") {
      (window as Window).Buffer = require("buffer").Buffer;
    }
    if (typeof (window as Window).process === "undefined") {
      (window as Window).process = require("process");
    }
  }, []);

  return <>{children}</>;
}
