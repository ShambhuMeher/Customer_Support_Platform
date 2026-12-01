import { DONE_STATUSES } from "../types";

export const SLA_HOURS = { Urgent: 4, High: 24, Medium: 48, Low: 72 };

export function formatDuration(ms) {
  const minutes = Math.floor(ms / 60000);
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ${minutes % 60}m`;
  return `${Math.floor(hours / 24)}d ${hours % 24}h`;
}

export function getSla(ticket, now = Date.now()) {
  if (DONE_STATUSES.includes(ticket.status)) {
    return { state: "met", label: "SLA met" };
  }

  const total = SLA_HOURS[ticket.priority] * 60 * 60 * 1000;
  const due = new Date(ticket.createdAt).getTime() + total;
  const left = due - now;

  if (left <= 0) return { state: "overdue", label: `Overdue ${formatDuration(-left)}` };
  if (left < total * 0.25) return { state: "warning", label: `${formatDuration(left)} left` };
  return { state: "ok", label: `${formatDuration(left)} left` };
}
