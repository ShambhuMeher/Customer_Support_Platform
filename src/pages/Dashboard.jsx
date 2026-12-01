import { AlarmClock, AlertTriangle, ArrowRight, CheckCircle2, CircleDot, Hourglass, Timer } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useTickets } from "../features/tickets/ticketStore";
import { PRIORITIES, STATUSES, DONE_STATUSES } from "../types";
import { isToday, timeAgo } from "../utils/format";
import { getSla } from "../utils/sla";
import { useNow } from "../hooks/useNow";
import Header from "../components/Header";
import Avatar from "../components/Avatar";
import SlaBadge from "../components/SlaBadge";

function getAverageResponseMinutes(tickets) {
  const times = [];
  tickets.forEach((t) => {
    const firstCustomer = t.messages.find((m) => m.type === "customer");
    const firstAgent = t.messages.find((m) => m.type === "agent");
    if (firstCustomer && firstAgent) {
      times.push((new Date(firstAgent.time) - new Date(firstCustomer.time)) / 60000);
    }
  });
  if (times.length === 0) return 0;
  return Math.round(times.reduce((sum, n) => sum + n, 0) / times.length);
}

const formatMinutes = (min) => (min < 60 ? `${min}m` : `${Math.floor(min / 60)}h ${min % 60}m`);

function getLast7Days(tickets) {
  return Array.from({ length: 7 }, (_, i) => {
    const day = new Date();
    day.setDate(day.getDate() - (6 - i));
    const count = tickets.filter((t) => new Date(t.createdAt).toDateString() === day.toDateString()).length;
    return { label: day.toLocaleDateString("en-US", { weekday: "short" }), date: day.toDateString(), count };
  });
}

function greeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

function StatCard({ icon, label, value, note, tone, onClick }) {
  return (
    <button className={`stat-card tone-${tone}`} onClick={onClick} disabled={!onClick}>
      <span className="stat-top">
        <span className="stat-icon">{icon}</span>
        {onClick && <ArrowRight size={16} className="stat-arrow" />}
      </span>
      <span className="stat-label">{label}</span>
      <strong className="stat-value">{value}</strong>
      <span className="stat-note">{note}</span>
    </button>
  );
}

function BarChart({ rows }) {
  const max = Math.max(1, ...rows.map((r) => r.value));
  return (
    <ul className="bar-chart">
      {rows.map((row) => (
        <li key={row.label} title={`${row.label}: ${row.value} tickets`}>
          <span className="bar-label">{row.label}</span>
          <span className="bar-track">
            <span className="bar-fill" style={{ width: `${(row.value / max) * 100}%` }} />
          </span>
          <span className="bar-value">{row.value}</span>
        </li>
      ))}
    </ul>
  );
}

function ColumnChart({ days }) {
  const max = Math.max(1, ...days.map((d) => d.count));
  return (
    <div className="col-chart">
      {days.map((d) => (
        <div key={d.date} className="col" title={`${d.date}: ${d.count} new tickets`}>
          <span className="col-value">{d.count}</span>
          <span className="col-bar" style={{ height: `${(d.count / max) * 100}%` }} />
          <span className="col-label">{d.label}</span>
        </div>
      ))}
    </div>
  );
}

function Dashboard() {
  const navigate = useNavigate();
  const { tickets, agents, currentAgent, getTicket, openTicket, updateFilter, clearFilters, loading } = useTickets();
  const now = useNow(60000);

  const active = tickets.filter((t) => !DONE_STATUSES.includes(t.status));
  const openCount = tickets.filter((t) => t.status === "Open").length;
  const unread = tickets.filter((t) => t.unread).length;
  const highPriority = active.filter((t) => t.priority === "High" || t.priority === "Urgent").length;
  const urgent = active.filter((t) => t.priority === "Urgent").length;
  const waiting = tickets.filter((t) => t.status === "Waiting for Customer").length;
  const resolvedToday = tickets.filter((t) => t.status === "Resolved" && isToday(t.resolvedAt)).length;
  const avgResponse = getAverageResponseMinutes(tickets);

  const days = getLast7Days(tickets);
  const byStatus = STATUSES.map((s) => ({ label: s, value: tickets.filter((t) => t.status === s).length }));
  const byPriority = [...PRIORITIES].reverse().map((p) => ({
    label: p,
    value: active.filter((t) => t.priority === p).length,
  }));

  const atRisk = active
    .map((t) => ({ ticket: t, sla: getSla(t, now) }))
    .filter((x) => x.sla.state === "overdue" || x.sla.state === "warning")
    .slice(0, 5);

  const recent = tickets
    .flatMap((t) => t.activity.map((a) => ({ ...a, ticketId: t.id })))
    .sort((a, b) => new Date(b.time) - new Date(a.time))
    .slice(0, 6);

  function showInbox(name, value) {
    clearFilters();
    if (name) updateFilter(name, value);
    navigate("/tickets");
  }

  const show = (value) => (loading ? "–" : value);

  return (
    <div className="page">
      <Header
        title={`${greeting()}, ${currentAgent.name.split(" ")[0]} 👋`}
        subtitle={`Here's what's happening with support today · ${new Date().toLocaleDateString("en-US", {
          weekday: "long",
          month: "long",
          day: "numeric",
        })}`}
      >
        <button className="btn btn-primary" onClick={() => showInbox()}>
          Open inbox <ArrowRight size={16} />
        </button>
      </Header>

      <div className="stats-grid">
        <StatCard
          icon={<CircleDot size={18} />}
          label="Open Tickets"
          value={show(openCount)}
          note={`${unread} unread messages`}
          tone="blue"
          onClick={() => showInbox("status", "Open")}
        />
        <StatCard
          icon={<AlertTriangle size={18} />}
          label="High Priority"
          value={show(highPriority)}
          note={`${urgent} urgent`}
          tone="red"
        />
        <StatCard
          icon={<Hourglass size={18} />}
          label="Waiting for Customer"
          value={show(waiting)}
          note="Waiting on reply"
          tone="amber"
          onClick={() => showInbox("status", "Waiting for Customer")}
        />
        <StatCard
          icon={<CheckCircle2 size={18} />}
          label="Resolved Today"
          value={show(resolvedToday)}
          note={`${tickets.filter((t) => t.status === "Resolved").length} resolved in total`}
          tone="green"
        />
        <StatCard
          icon={<Timer size={18} />}
          label="Avg. Response Time"
          value={show(formatMinutes(avgResponse))}
          note="Time to first reply"
          tone="purple"
        />
      </div>

      <div className="dashboard-grid">
        <div className="card span-2">
          <div className="card-title">
            <h3>New tickets · last 7 days</h3>
            <span className="muted">{days.reduce((sum, d) => sum + d.count, 0)} tickets</span>
          </div>
          <ColumnChart days={days} />
        </div>

        <div className="card">
          <div className="card-title">
            <h3>Tickets by status</h3>
            <span className="muted">{tickets.length} total</span>
          </div>
          <BarChart rows={byStatus} />
        </div>

        <div className="card">
          <div className="card-title">
            <h3>
              <AlarmClock size={16} className="title-icon danger" /> SLA at risk
            </h3>
            <span className="muted">{atRisk.length} tickets</span>
          </div>
          {atRisk.length === 0 ? (
            <p className="muted small">All tickets are within their SLA 🎉</p>
          ) : (
            <ul className="risk-list">
              {atRisk.map(({ ticket }) => (
                <li key={ticket.id}>
                  <button className="link-row" onClick={() => openTicket(ticket.id)}>
                    <span>
                      <strong>{ticket.id}</strong>
                      <small className="muted">{ticket.subject}</small>
                    </span>
                    <SlaBadge ticket={ticket} />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="card">
          <div className="card-title">
            <h3>Active tickets by priority</h3>
            <span className="muted">{active.length} active</span>
          </div>
          <BarChart rows={byPriority} />
        </div>

        <div className="card">
          <div className="card-title">
            <h3>Team availability</h3>
            <span className="muted">{agents.filter((a) => a.status === "online").length} online</span>
          </div>
          <ul className="team-list">
            {agents.map((agent) => (
              <li key={agent.id}>
                <Avatar name={agent.name} size={34} status={agent.status} />
                <span>
                  <strong>{agent.name}</strong>
                  <small className="muted">{agent.role}</small>
                </span>
                <span className="workload" title="Active tickets">
                  {active.filter((t) => t.agentId === agent.id).length} active
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div className="card span-3">
          <div className="card-title">
            <h3>Recent activity</h3>
          </div>
          <ul className="recent-activity two-cols">
            {recent.map((a) => (
              <li key={a.ticketId + a.id}>
                <span className="dot" />
                <button className="link-row" onClick={() => openTicket(a.ticketId)}>
                  <p>
                    <strong>{a.ticketId}</strong> · {a.text}
                  </p>
                  <small className="muted">
                    {getTicket(a.ticketId)?.subject} · {timeAgo(a.time)}
                  </small>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
