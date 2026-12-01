import { useEffect, useState } from "react";
import { ArrowLeft, Calendar, Inbox, Lock, RotateCcw, Tag } from "lucide-react";
import { useTickets } from "../features/tickets/ticketStore";
import { PRIORITIES, STATUSES } from "../types";
import { formatDateTime } from "../utils/format";
import Avatar from "../components/Avatar";
import Modal from "../components/Modal";
import StatusBadge from "../components/StatusBadge";
import PriorityBadge from "../components/PriorityBadge";
import SlaBadge from "../components/SlaBadge";
import TicketConversation from "../features/tickets/TicketConversation";
import CustomerProfile from "../features/customers/CustomerProfile";
import ActivityTimeline from "../features/activity/ActivityTimeline";
import AiSummary from "../features/ai/AiSummary";

function TicketDetails() {
  const {
    selectedTicketId,
    getTicket,
    getCustomer,
    agents,
    goTo,
    changeStatus,
    changePriority,
    assignAgent,
    openCustomer,
    markRead,
  } = useTickets();
  const [confirmClose, setConfirmClose] = useState(false);

  const ticket = getTicket(selectedTicketId);

  useEffect(() => {
    if (ticket?.unread) markRead(ticket.id);
  }, [ticket, markRead]);

  if (!ticket) {
    return (
      <div className="page">
        <div className="card empty-state">
          <div className="empty-icon">
            <Inbox size={26} />
          </div>
          <h3>No ticket selected</h3>
          <p>Pick a ticket from the inbox to see the conversation.</p>
          <button className="btn btn-primary" onClick={() => goTo("inbox")}>
            Go to inbox
          </button>
        </div>
      </div>
    );
  }

  const customer = getCustomer(ticket.customerId);
  const isClosed = ticket.status === "Closed";

  function handleStatusChange(newStatus) {
    if (newStatus === "Closed") setConfirmClose(true);
    else changeStatus(ticket.id, newStatus);
  }

  return (
    <div className="page">
      <button className="back-btn" onClick={() => goTo("inbox")}>
        <ArrowLeft size={16} /> Back to tickets
      </button>

      <div className="details-layout">
        <div className="details-main">
          <div className="card ticket-header">
            <div className="ticket-header-top">
              <div>
                <div className="ticket-id-row">
                  <span className="ticket-id">#{ticket.id}</span>
                  <StatusBadge status={ticket.status} />
                  <PriorityBadge priority={ticket.priority} />
                  <SlaBadge ticket={ticket} />
                </div>
                <h2>{ticket.subject}</h2>
                <div className="ticket-meta">
                  <button className="customer-link" onClick={() => openCustomer(customer.id)}>
                    <Avatar name={customer.name} size={24} />
                    {customer.name}
                  </button>
                  <span>
                    <Calendar size={14} /> Created {formatDateTime(ticket.createdAt)}
                  </span>
                  <span>
                    <Tag size={14} /> {ticket.category}
                  </span>
                </div>
              </div>

              {isClosed ? (
                <button className="btn btn-light" onClick={() => changeStatus(ticket.id, "Open")}>
                  <RotateCcw size={15} /> Reopen Ticket
                </button>
              ) : (
                <button className="btn btn-danger-light" onClick={() => setConfirmClose(true)}>
                  <Lock size={15} /> Close Ticket
                </button>
              )}
            </div>

            <div className="ticket-controls">
              <label>
                <span>Status</span>
                <select value={ticket.status} onChange={(e) => handleStatusChange(e.target.value)}>
                  {STATUSES.map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </label>

              <label>
                <span>Priority</span>
                <select value={ticket.priority} onChange={(e) => changePriority(ticket.id, e.target.value)}>
                  {PRIORITIES.map((p) => (
                    <option key={p}>{p}</option>
                  ))}
                </select>
              </label>

              <label>
                <span>Assigned agent</span>
                <select value={ticket.agentId || ""} onChange={(e) => assignAgent(ticket.id, e.target.value || null)}>
                  <option value="">Unassigned</option>
                  {agents.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name} ({a.status})
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </div>

          <TicketConversation key={ticket.id} ticket={ticket} />
        </div>

        <aside className="details-side">
          <CustomerProfile customerId={ticket.customerId} currentTicketId={ticket.id} />
          <div className="card">
            <AiSummary key={ticket.id} ticket={ticket} />
          </div>
          <ActivityTimeline activity={ticket.activity} />
        </aside>
      </div>

      <Modal
        open={confirmClose}
        danger
        title={`Close ticket ${ticket.id}?`}
        message="The customer will not be able to reply until the ticket is reopened."
        confirmText="Yes, close ticket"
        onCancel={() => setConfirmClose(false)}
        onConfirm={() => {
          changeStatus(ticket.id, "Closed");
          setConfirmClose(false);
        }}
      />
    </div>
  );
}

export default TicketDetails;
