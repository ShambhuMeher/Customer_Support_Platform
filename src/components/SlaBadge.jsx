import { AlarmClock, CheckCircle2 } from "lucide-react";
import { getSla } from "../utils/sla";
import { useNow } from "../hooks/useNow";

function SlaBadge({ ticket }) {
  const now = useNow(30000);
  const sla = getSla(ticket, now);

  return (
    <span className={`sla sla-${sla.state}`} title="SLA countdown (based on priority)">
      {sla.state === "met" ? <CheckCircle2 size={13} /> : <AlarmClock size={13} />}
      {sla.label}
    </span>
  );
}

export default SlaBadge;
