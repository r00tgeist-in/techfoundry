import { useEffect, useRef } from "react";

const ROUTE_PHRASES: Record<string, string[]> = {
  "/": [
    "techfoundry",
    "ideas. made. real.",
    "aaryaman {founder}",
    "nilay {founder}",
    "✦ techfoundry ✦",
    "india · 20.5937° n"
  ],
  "/about": [
    "techfoundry || the collective",
    "02 || nilay mishra",
    "different minds. common ground.",
    "meet the team",
    "techfoundry · india"
  ],
  "/projects": [
    "techfoundry || work & ops",
    "r00tgeist || offensive lab",
    "break to understand",
    "disciplines (06)",
    "active telemetry"
  ],
  "/contact": [
    "techfoundry || transmission",
    "team@techfoundry.in",
    "start something with us",
    "india || open to the world"
  ]
};

export function useAnimatedTitle(route: string) {
  const phrases = ROUTE_PHRASES[route] || ROUTE_PHRASES["/"];
  const phraseIndexRef = useRef(0);
  const charIndexRef = useRef(0);
  const isDeletingRef = useRef(false);
  const isBlurredRef = useRef(false);

  useEffect(() => {
    phraseIndexRef.current = 0;
    charIndexRef.current = 0;
    isDeletingRef.current = false;

    let timeoutId: number;

    const tick = () => {
      if (isBlurredRef.current) return;

      const currentList = ROUTE_PHRASES[route] || ROUTE_PHRASES["/"];
      const currentPhrase = currentList[phraseIndexRef.current % currentList.length];

      if (!isDeletingRef.current) {
        charIndexRef.current++;
        document.title = currentPhrase.slice(0, charIndexRef.current) + (charIndexRef.current < currentPhrase.length ? " ▌" : "");

        if (charIndexRef.current >= currentPhrase.length) {
          isDeletingRef.current = true;
          timeoutId = window.setTimeout(tick, 1800);
          return;
        }
        timeoutId = window.setTimeout(tick, 95);
      } else {
        charIndexRef.current--;
        document.title = currentPhrase.slice(0, charIndexRef.current) + (charIndexRef.current > 0 ? " ▌" : "");

        if (charIndexRef.current <= 0) {
          isDeletingRef.current = false;
          phraseIndexRef.current = (phraseIndexRef.current + 1) % currentList.length;
          timeoutId = window.setTimeout(tick, 350);
          return;
        }
        timeoutId = window.setTimeout(tick, 45);
      }
    };

    tick();

    const onBlur = () => {
      isBlurredRef.current = true;
      document.title = "✦ come back! || techfoundry";
    };

    const onFocus = () => {
      isBlurredRef.current = false;
      document.title = "✦ welcome back || techfoundry";
      window.setTimeout(() => {
        charIndexRef.current = 0;
        isDeletingRef.current = false;
        tick();
      }, 1000);
    };

    window.addEventListener("blur", onBlur);
    window.addEventListener("focus", onFocus);

    return () => {
      clearTimeout(timeoutId);
      window.removeEventListener("blur", onBlur);
      window.removeEventListener("focus", onFocus);
      document.title = "TechFoundry";
    };
  }, [route]);
}
