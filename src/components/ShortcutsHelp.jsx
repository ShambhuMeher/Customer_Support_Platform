import { Keyboard, X } from "lucide-react";
import { useEffect } from "react";
import { useTickets } from "../features/tickets/ticketStore";

const SHORTCUTS = [
  { keys: ["/"], text: "Search tickets" },
  { keys: ["j"], text: "Next ticket (inbox)" },
  { keys: ["k"], text: "Previous ticket (inbox)" },
  { keys: ["Enter"], text: "Open selected ticket" },
  { keys: ["x"], text: "Select / unselect ticket" },
  { keys: ["d"], text: "Go to dashboard" },
  { keys: ["i"], text: "Go to inbox" },
  { keys: ["c"], text: "Go to customers" },
  { keys: ["["], text: "Open / close sidebar" },
  { keys: ["t"], text: "Toggle dark mode" },
  { keys: ["Ctrl", "Enter"], text: "Send reply" },
  { keys: ["?"], text: "Show this help" },
];

function ShortcutsHelp() {
  const { shortcutsOpen, setShortcutsOpen } = useTickets();

  useEffect(() => {
    if (!shortcutsOpen) return;
    const handleKey = (e) => e.key === "Escape" && setShortcutsOpen(false);
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [shortcutsOpen, setShortcutsOpen]);

  if (!shortcutsOpen) return null;

  return (
    <div className="modal-overlay" onClick={() => setShortcutsOpen(false)}>
      <div className="modal modal-wide" role="dialog" aria-modal="true" aria-labelledby="sc-title" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <div className="modal-icon">
            <Keyboard size={20} />
          </div>
          <h3 id="sc-title">Keyboard shortcuts</h3>
          <button className="icon-btn" onClick={() => setShortcutsOpen(false)} aria-label="Close" autoFocus>
            <X size={18} />
          </button>
        </div>
        <ul className="shortcut-list">
          {SHORTCUTS.map((s) => (
            <li key={s.text}>
              <span>{s.text}</span>
              <span>
                {s.keys.map((k) => (
                  <kbd key={k}>{k}</kbd>
                ))}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export default ShortcutsHelp;
