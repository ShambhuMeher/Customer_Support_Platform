import { useState } from "react";
import { Building2, Calendar, ChevronRight, Mail, Phone, Plus, Tag, X } from "lucide-react";
import { useTickets } from "../tickets/ticketStore";
import { DONE_STATUSES } from "../../types";
import { formatDate, formatDateTime, timeAgo } from "../../utils/format";
import Avatar from "../../components/Avatar";
import StatusBadge from "../../components/StatusBadge";

function CustomerTags({ customer }) {
  const { addCustomerTag, removeCustomerTag } = useTickets();
  const [adding, setAdding] = useState(false);
  const [value, setValue] = useState("");
  const [error, setError] = useState("");

  function handleSubmit(e) {
    e.preventDefault();
    const tag = value.trim();
    if (!tag) return setError("Tag cannot be empty.");
    if (tag.length > 20) return setError("Max 20 characters.");
    if (customer.tags.some((t) => t.toLowerCase() === tag.toLowerCase())) return setError("Tag already exists.");

    addCustomerTag(customer.id, tag);
    setValue("");
    setError("");
    setAdding(false);
  }

  return (
    <div className="tags-area">
      <div className="tags">
        {customer.tags.map((tag) => (
          <span key={tag} className="chip">
            <Tag size={11} />
            {tag}
            <button onClick={() => removeCustomerTag(customer.id, tag)} aria-label={`Remove tag ${tag}`}>
              <X size={11} />
            </button>
          </span>
        ))}

        {!adding && (
          <button className="chip chip-add" onClick={() => setAdding(true)}>
            <Plus size={12} /> Add tag
          </button>
        )}
      </div>

      {adding && (
        <form className="tag-form" onSubmit={handleSubmit} noValidate>
          <input
            autoFocus
            value={value}
            onChange={(e) => {
              setValue(e.target.value);
              setError("");
            }}
            onKeyDown={(e) => e.key === "Escape" && setAdding(false)}
            placeholder="e.g. VIP"
            aria-label="New tag"
            aria-invalid={!!error}
          />
          <button type="submit" className="btn btn-primary btn-sm">
            Add
          </button>
          <button type="button" className="btn btn-light btn-sm" onClick={() => setAdding(false)}>
            Cancel
          </button>
          {error && <p className="error-text">{error}</p>}
        </form>
      )}
    </div>
  );
}

function CustomerProfile({ customerId, currentTicketId }) {
  const { tickets, getCustomer, openTicket } = useTickets();
  const customer = getCustomer(customerId);

  if (!customer) return null;

  const customerTickets = tickets
    .filter((t) => t.customerId === customerId)
    .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));

  const openCount = customerTickets.filter((t) => !DONE_STATUSES.includes(t.status)).length;
  const otherTickets = customerTickets.filter((t) => t.id !== currentTicketId);

  const recentActivity = customerTickets
    .flatMap((t) => t.activity.map((a) => ({ ...a, ticketId: t.id })))
    .sort((a, b) => new Date(b.time) - new Date(a.time))
    .slice(0, 4);

  return (
    <div className="card customer-card">
      <div className="customer-top">
        <Avatar name={customer.name} size={52} />
        <div>
          <h3>{customer.name}</h3>
          <p className="muted">{customer.company}</p>
        </div>
      </div>

      <CustomerTags customer={customer} />

      <ul className="info-list">
        <li>
          <Mail size={15} />
          <a href={`mailto:${customer.email}`}>{customer.email}</a>
        </li>
        <li>
          <Phone size={15} />
          {customer.phone}
        </li>
        <li>
          <Building2 size={15} />
          {customer.company}
        </li>
        <li>
          <Calendar size={15} />
          Customer since {formatDate(customer.customerSince)}
        </li>
      </ul>

      <div className="mini-stats">
        <div>
          <strong>{customerTickets.length}</strong>
          <span>Total tickets</span>
        </div>
        <div>
          <strong>{openCount}</strong>
          <span>Open tickets</span>
        </div>
      </div>

      <h4 className="section-title">{currentTicketId ? "Previous conversations" : "Conversations"}</h4>
      {otherTickets.length === 0 ? (
        <p className="muted small">No other tickets.</p>
      ) : (
        <ul className="prev-tickets">
          {otherTickets.map((t) => (
            <li key={t.id}>
              <button onClick={() => openTicket(t.id)}>
                <div>
                  <span className="prev-id">{t.id}</span>
                  <p>{t.subject}</p>
                  <small className="muted">{timeAgo(t.updatedAt)}</small>
                </div>
                <StatusBadge status={t.status} />
                <ChevronRight size={16} className="muted" />
              </button>
            </li>
          ))}
        </ul>
      )}

      <h4 className="section-title">Recent activity</h4>
      <ul className="recent-activity">
        {recentActivity.map((a) => (
          <li key={a.ticketId + a.id}>
            <span className="dot" />
            <div>
              <p>
                <strong>{a.ticketId}</strong> · {a.text}
              </p>
              <small className="muted">{formatDateTime(a.time)}</small>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default CustomerProfile;
