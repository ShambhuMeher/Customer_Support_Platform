import { useEffect, useState } from "react";
import { BadgeCheck, ChevronUp, Maximize2, MousePointerClick, Trash2, UserRound } from "lucide-react";
import { useTickets } from "./ticketStore";
import { STATUSES } from "../../types";
import Avatar from "../../components/Avatar";
import StatusBadge from "../../components/StatusBadge";
import PriorityBadge from "../../components/PriorityBadge";
import SlaBadge from "../../components/SlaBadge";
import Popover from "../../components/Popover";
import Modal from "../../components/Modal";
import AiSummary from "../ai/AiSummary";
import ActivityTimeline from "../activity/ActivityTimeline";

function TicketPreview({ ticket }) {
  const { getCustomer, getAgent, openTicket, openCustomer, changeStatus, deleteTickets, markRead } = useTickets();
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [confirmClose, setConfirmClose] = useState(false);

  useEffect(() => {
    if (ticket?.unread) markRead(ticket.id);
  }, [ticket, markRead]);

  if (!ticket) {
    return (
      <div className="preview">
        <div className="empty-state">
          <div className="empty-icon">
            <MousePointerClick size={26} />
          </div>
          <h3>No ticket selected</h3>
          <p>Click a ticket to see its details here.</p>
        </div>
      </div>
    );
  }

  const customer = getCustomer(ticket.customerId);
  const agent = getAgent(ticket.agentId);

  return (
    <div className="preview">
      <div className="pane-head preview-head">
        <div>
          <div className="preview-id">
            <h2>#{ticket.id}</h2>
            <StatusBadge status={ticket.status} />
          </div>
          <p className="muted small">Ticket Details</p>
        </div>
        <button className="icon-btn" onClick={() => openTicket(ticket.id)} title="Open full ticket" aria-label="Open full ticket">
          <Maximize2 size={17} />
        </button>
      </div>

      <div className="preview-body">
        <div className="preview-section">
          <p className="label">Issued By</p>
          <div className="issuer">
            <Avatar name={customer.name} size={38} />
            <div className="issuer-text">
              <strong>
                {customer.name} <BadgeCheck size={15} className="verified" aria-label="Verified customer" />
              </strong>
              <small className="muted">{customer.email}</small>
            </div>
            <button
              className="icon-btn soft"
              onClick={() => openCustomer(customer.id)}
              title="View customer profile"
              aria-label="View customer profile"
            >
              <UserRound size={17} />
            </button>
          </div>

          <div className="preview-meta">
            <PriorityBadge priority={ticket.priority} />
            <SlaBadge ticket={ticket} />
            <span className="muted small">{agent ? `Agent: ${agent.name}` : "Unassigned"}</span>
          </div>
        </div>

        <div className="preview-section">
          <AiSummary key={ticket.id} ticket={ticket} />
        </div>

        <div className="preview-section">
          <ActivityTimeline activity={ticket.activity} limit={3} plain />
        </div>
      </div>

      <div className="preview-foot">
        <button className="btn btn-light" onClick={() => setConfirmDelete(true)}>
          <Trash2 size={15} /> Remove Ticket
        </button>

        <Popover
          label="Update Ticket"
          showLabel
          placement="top-right"
          buttonClass="btn btn-primary"
          button={<ChevronUp size={15} className="popover-chevron" />}
        >
          {(close) => (
            <div className="menu">
              <p className="menu-title">Change status to</p>
              {STATUSES.map((status) => (
                <button
                  key={status}
                  className="menu-item"
                  disabled={status === ticket.status}
                  onClick={() => {
                    if (status === "Closed") setConfirmClose(true);
                    else changeStatus(ticket.id, status);
                    close();
                  }}
                >
                  <StatusBadge status={status} />
                </button>
              ))}
            </div>
          )}
        </Popover>
      </div>

      <Modal
        open={confirmDelete}
        danger
        title={`Remove ticket ${ticket.id}?`}
        message="This ticket and its conversation will be deleted. This cannot be undone."
        confirmText="Yes, remove"
        onCancel={() => setConfirmDelete(false)}
        onConfirm={() => {
          deleteTickets([ticket.id]);
          setConfirmDelete(false);
        }}
      />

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

export default TicketPreview;
