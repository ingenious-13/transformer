import { useEffect, useRef } from "react";
import { MotionValue } from "framer-motion";

function generateSessionId() {
  return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
}

export function useAnalytics(scrollYProgress: MotionValue<number>) {
  const sessionId = useRef("");
  const depthTracking = useRef(new Set<number>());

  useEffect(() => {
    // Generate session ID on mount
    sessionId.current = generateSessionId();

    // Track Page View on Mount
    const trackPageView = async () => {
      try {
        await fetch("/api/analytics", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            event_type: "page_view",
            page: window.location.pathname,
            session_id: sessionId.current,
            metadata: { userAgent: navigator.userAgent }
          }),
        });
      } catch (err) {
        // Fire and forget
      }
    };

    trackPageView();
  }, []);

  // Track Scroll Depth using Framer Motion's onChange event
  useEffect(() => {
    let timeoutId: ReturnType<typeof setTimeout>;

    const unsubscribe = scrollYProgress.on("change", (latest) => {
      const percentage = Math.round(latest * 100);
      
      // We want to track at 25%, 50%, 75%, and 100%
      const milestones = [25, 50, 75, 100];
      
      const reachedMilestone = milestones.find(m => percentage >= m && !depthTracking.current.has(m));

      if (reachedMilestone) {
        depthTracking.current.add(reachedMilestone);

        // Debounce actual tracking to avoid spamming
        clearTimeout(timeoutId);
        timeoutId = setTimeout(async () => {
          try {
            await fetch("/api/analytics", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                event_type: "scroll_depth",
                page: window.location.pathname,
                session_id: sessionId.current,
                metadata: { depth: reachedMilestone }
              }),
            });
          } catch (e) {
            // Fire and forget
          }
        }, 500);
      }
    });

    return () => {
      unsubscribe();
      clearTimeout(timeoutId);
    };
  }, [scrollYProgress]);
}
