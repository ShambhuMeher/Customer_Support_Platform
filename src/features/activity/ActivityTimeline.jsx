import {
  CheckCircle2,
  Flag,
  Lock,
  MessageSquare,
  PlusCircle,
  RefreshCw,
  RotateCcw,
  StickyNote,
  UserPlus,
} from "lucide-react";
import { formatDateTime } from "../../utils/format";

const ICONS = {
  created: PlusCircle,
  assigned: UserPlus,
  priority: Flag,
  reply: MessageSquare,
  note: StickyNote,
  status: RefreshCw,
  resolved: CheckCircle2,
  closed: Lock,
  reopened: RotateCcw,
};

function ActivityTimeline({ activity, title = "Activity Timeline", limit, plain = false }) {
  const sorted = [...activity].sort((a, b) => new Date(b.time) - new Date(a.time));
  const shown = limit ? sorted.slice(0, limit) : sorted;

  return (
    <div className={plain ? "timeline-plain" : "card"}>
      <div className="card-title">
        <h3>{title}</h3>
        <span className="muted">{activity.length} events</span>
      </div>

      {shown.length === 0 && <p className="muted small">No activity yet.</p>}

      <ul className="timeline">
        {shown.map((item) => {
          const Icon = ICONS[item.type] || RefreshCw;
          return (
            <li key={item.id} className={`tl-item tl-${item.type}`}>
              <span className="tl-icon">
                <Icon size={14} />
              </span>
              <div>
                <p>{item.text}</p>
                <small className="muted">{formatDateTime(item.time)}</small>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export default ActivityTimeline;
