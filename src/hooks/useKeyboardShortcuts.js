import { useEffect } from "react";

export function useKeyboardShortcuts(shortcuts) {
  useEffect(() => {
    function handleKey(e) {
      const tag = e.target.tagName;
      const isTextInput = tag === "INPUT" && !["checkbox", "radio", "button"].includes(e.target.type);
      const typing = isTextInput || tag === "TEXTAREA" || tag === "SELECT";
      if (typing || e.ctrlKey || e.metaKey || e.altKey) return;

      const onButton = e.target.closest("button, a, [role='button']");
      if (e.key === "Enter" && onButton) return;

      const action = shortcuts[e.key];
      if (action) {
        e.preventDefault();
        action();
      }
    }

    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  });
}
