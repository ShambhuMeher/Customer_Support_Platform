import { useEffect } from "react";
import { ChevronRight, Flag, SearchX } from "lucide-react";
import { useTickets } from "./ticketStore";
import { timeAgo, toSlug } from "../../utils/format";
import StatusBadge from "../../components/StatusBadge";
import Avatar from "../../components/Avatar";

function SkeletonRows() {
  return Array.from({ length: 8 }).map((_, i) => (
    <div key={i} className="ticket-row skeleton-row">
      <span className="skeleton" style={{ width: 16 }} />
      <span className="skeleton" style={{ width: "80%" }} />
      <span className="skeleton" style={{ width: "90%" }} />
      <span className="skeleton col-category" style={{ width: "70%" }} />
      <span className="skeleton" style={{ width: "70%" }} />
    </div>
  ));
}

function TicketList({ tickets, activeId, checkedIds, onRowClick, onToggleCheck, onToggleAll }) {
  const { loading, getCustomer, getAgent, clearFilters } = useTickets();
  const allChecked = tickets.length > 0 && tickets.every((t) => checkedIds.includes(t.id));

  useEffect(() => {
    document.querySelector(".ticket-row.active")?.scrollIntoView({ block: "nearest" });
  }, [activeId]);

  return (
    <div className="ticket-table">
      <div className="ticket-row ticket-head">
        <input type="checkbox" checked={allChecked} onChange={onToggleAll} aria-label="Select all tickets on this page" />
        <span>#</span>
        <span>Issue</span>
        <span className="col-category">Category</span>
        <span className="col-agent">Agent</span>
        <span>Status</span>
        <span className="col-time">Updated</span>
        <span />
      </div>

      {loading && <SkeletonRows />}

      {!loading && tickets.length === 0 && (
        <div className="empty-state">
          <div className="empty-icon">
            <SearchX size={26} />
          </div>
          <h3>No tickets found</h3>
          <p>Try a different search or remove some filters.</p>
          <button className="btn btn-light" onClick={clearFilters}>
            Clear filters
          </button>
        </div>
      )}

      {!loading &&
        tickets.map((ticket) => {
          const customer = getCustomer(ticket.customerId);
          const agent = getAgent(ticket.agentId);
          const lastMessage = ticket.messages.filter((m) => m.type !== "system").at(-1);
          const checked = checkedIds.includes(ticket.id);

          return (
            <div
              key={ticket.id}
              className={`ticket-row ${ticket.unread ? "unread" : ""} ${ticket.id === activeId ? "active" : ""} ${
                checked ? "checked" : ""
              }`}
              onClick={() => onRowClick(ticket.id)}
              onKeyDown={(e) => e.key === "Enter" && onRowClick(ticket.id)}
              tabIndex={0}
              role="button"
              aria-label={`Ticket ${ticket.id}: ${ticket.subject}`}
            >
              <input
                type="checkbox"
                checked={checked}
                onClick={(e) => e.stopPropagation()}
                onChange={() => onToggleCheck(ticket.id)}
                aria-label={`Select ticket ${ticket.id}`}
              />

              <span className="cell-id">
                {ticket.unread && <span className="unread-dot" title="Unread" />}
                {ticket.id}
              </span>

              <span className="cell-issue">
                <span className="issue-title">
                  <Flag
                    size={14}
                    fill="currentColor"
                    className={`flag-${toSlug(ticket.priority)}`}
                    aria-label={`${ticket.priority} priority`}
                  >
                    <title>{ticket.priority} priority</title>
                  </Flag>
                  <strong>{ticket.subject}</strong>
                </span>
                <small>
                  <b>{customer?.name}</b> · {lastMessage?.text}
                </small>
              </span>

              <span className="col-category">
                <span className="tag">{ticket.category}</span>
              </span>

              <span className="col-agent">
                {agent ? (
                  <span className="agent-cell">
                    <Avatar name={agent.name} size={24} />
                    <span>{agent.name.split(" ")[0]}</span>
                  </span>
                ) : (
                  <em className="muted">Unassigned</em>
                )}
              </span>

              <span className="cell-status">
                <StatusBadge status={ticket.status} />
              </span>

              <span className="col-time">{timeAgo(ticket.updatedAt)}</span>

              <ChevronRight size={16} className="row-arrow" />
            </div>
          );
        })}
    </div>
  );
}

export default TicketList;
