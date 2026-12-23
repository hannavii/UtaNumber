"use client";
import { createContext, useEffect, useState } from "react";
type Prompt = Event & { prompt: () => Promise<void> };
export default function Install() {
  const [prompt, setPrompt] = useState<Prompt>();
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    if (
      !("serviceWorker" in navigator) ||
      matchMedia("(display-mode: standalone)").matches
    )
      return;
    navigator.serviceWorker
      .register("/sw.js")
      .then(() => setVisible(true))
      .catch(() => setVisible(false));
    const offer = (event: Event) => {
      event.preventDefault();
      setPrompt(event as Prompt);
    };
    const installed = () => setVisible(false);
    window.addEventListener("beforeinstallprompt", offer);
    window.addEventListener("appinstalled", installed);
    return () => {
      window.removeEventListener("beforeinstallprompt", offer);
      window.removeEventListener("appinstalled", installed);
    };
  }, []);
  if (!visible) return null;
  return (
    <details>
      <summary>홈 화면에 추가</summary>
      {prompt ? (
        <button
          onClick={() => {
            void prompt.prompt();
            setPrompt(undefined);
          }}
        >
          앱 설치
        </button>
      ) : (
        <p>
          iPhone은 Safari 공유 메뉴에서, Android는 Chrome 메뉴에서 ‘홈 화면에
          추가’를 선택하세요.
        </p>
      )}
    </details>
  );
}

export const DirectContext = createContext({ tj: true, joy: true });
export function DirectMode({
  enabled,
  children,
}: {
  enabled: { tj: boolean; joy: boolean };
  children: React.ReactNode;
}) {
  return (
    <DirectContext.Provider value={enabled}>{children}</DirectContext.Provider>
  );
}
