import { Flag } from "lucide-react";
import { toSlug } from "../utils/format";

function PriorityBadge({ priority }) {
  return (
    <span className={`priority priority-${toSlug(priority)}`}>
      <Flag size={14} fill="currentColor" />
      {priority}
    </span>
  );
}

export default PriorityBadge;
