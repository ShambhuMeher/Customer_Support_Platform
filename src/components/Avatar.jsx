import { getInitials } from "../utils/format";

function colorIndex(name = "") {
  let sum = 0;
  for (const char of name) sum += char.charCodeAt(0);
  return sum % 6;
}

function Avatar({ name, size = 36, status }) {
  return (
    <div
      className={`avatar avatar-${colorIndex(name)}`}
      style={{ width: size, height: size, fontSize: Math.max(9, size * 0.38) }}
      title={status ? `${name} · ${status}` : name}
    >
      {getInitials(name || "?")}
      {status && <span className={`avatar-dot dot-${status}`} />}
    </div>
  );
}

export default Avatar;
