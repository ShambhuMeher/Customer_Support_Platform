import { BellRing, CheckCircle2 } from "lucide-react";
import { useTickets } from "../features/tickets/ticketStore";

function Toast() {
  const { toasts } = useTickets();

  return (
    <div className="toast-container" aria-live="polite">
      {toasts.map((toast) => (
        <div key={toast.id} className={`toast toast-${toast.type}`}>
          {toast.type === "success" ? <CheckCircle2 size={18} /> : <BellRing size={18} />}
          {toast.message}
        </div>
      ))}
    </div>
  );
}

export default Toast;
