import { toSlug } from "../utils/format";

function StatusBadge({ status }) {
  return <span className={`badge status-${toSlug(status)}`}>{status}</span>;
}

export default StatusBadge;
