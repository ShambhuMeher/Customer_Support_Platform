import { useEffect, useRef, useState } from "react";

function Popover({ button, label, children, placement = "bottom-left", buttonClass = "icon-btn", showLabel = false }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return;
    const handleClick = (e) => !ref.current.contains(e.target) && setOpen(false);
    const handleKey = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", handleClick);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleClick);
      document.removeEventListener("keydown", handleKey);
    };
  }, [open]);

  return (
    <div className="popover" ref={ref}>
      <button
        type="button"
        className={`${buttonClass} ${open ? "is-open" : ""}`}
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-label={label}
        title={label}
      >
        {button}
        {showLabel && <span>{label}</span>}
      </button>
      {open && <div className={`popover-panel ${placement}`}>{children(() => setOpen(false))}</div>}
    </div>
  );
}

export default Popover;
