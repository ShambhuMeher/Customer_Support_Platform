import { useState } from "react";
import { UserX } from "lucide-react";
import { useTickets } from "../features/tickets/ticketStore";
import { DONE_STATUSES } from "../types";
import Header from "../components/Header";
import SearchBar from "../components/SearchBar";
import Avatar from "../components/Avatar";
import CustomerProfile from "../features/customers/CustomerProfile";
import ActivityTimeline from "../features/activity/ActivityTimeline";

function Customers() {
  const { customers, tickets, selectedCustomerId, openCustomer } = useTickets();
  const [search, setSearch] = useState("");

  const query = search.toLowerCase();
  const filtered = customers.filter(
    (c) =>
      c.name.toLowerCase().includes(query) ||
      c.company.toLowerCase().includes(query) ||
      c.tags.some((tag) => tag.toLowerCase().includes(query))
  );

  const selectedActivity = tickets
    .filter((t) => t.customerId === selectedCustomerId)
    .flatMap((t) => t.activity.map((a) => ({ ...a, id: t.id + a.id, text: `${t.id} · ${a.text}` })));

  return (
    <div className="page">
      <Header title="Customers" subtitle={`${customers.length} customers`} />

      <div className="customers-layout">
        <div className="card customer-list">
          <SearchBar value={search} onChange={setSearch} placeholder="Search name, company or tag" />

          {filtered.length === 0 && (
            <div className="empty-state small">
              <UserX size={28} />
              <p>No customers found.</p>
            </div>
          )}

          <ul>
            {filtered.map((c) => {
              const open = tickets.filter((t) => t.customerId === c.id && !DONE_STATUSES.includes(t.status)).length;
              return (
                <li key={c.id}>
                  <button
                    className={`customer-item ${c.id === selectedCustomerId ? "active" : ""}`}
                    onClick={() => openCustomer(c.id)}
                  >
                    <Avatar name={c.name} size={38} />
                    <div className="customer-item-text">
                      <strong>{c.name}</strong>
                      <small className="muted">{c.company}</small>
                      {c.tags.length > 0 && (
                        <span className="mini-tags">
                          {c.tags.map((tag) => (
                            <span key={tag}>{tag}</span>
                          ))}
                        </span>
                      )}
                    </div>
                    <span className="filter-count" title="Open tickets">
                      {open} open
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        <CustomerProfile customerId={selectedCustomerId} />
        <ActivityTimeline activity={selectedActivity} title="All activity" />
      </div>
    </div>
  );
}

export default Customers;
