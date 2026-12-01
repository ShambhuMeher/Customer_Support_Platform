import { useState } from "react";
import {
  Bookmark,
  BookmarkPlus,
  CheckCircle2,
  ChevronDown,
  CircleDot,
  Clock,
  CreditCard,
  Flag,
  Hourglass,
  Layers,
  Lock,
  PanelLeftClose,
  RefreshCcw,
  ShieldCheck,
  UserX,
  Wrench,
  X,
} from "lucide-react";
import { useTickets } from "./ticketStore";
import { CATEGORIES, PRIORITIES, STATUSES } from "../../types";
import { toSlug } from "../../utils/format";
import Avatar from "../../components/Avatar";

const STATUS_ICONS = {
  Open: CircleDot,
  "In Progress": Clock,
  "Waiting for Customer": Hourglass,
  Resolved: CheckCircle2,
  Closed: Lock,
};

const CATEGORY_ICONS = {
  Billing: CreditCard,
  "Technical Issue": Wrench,
  "Account & Login": ShieldCheck,
  Subscription: RefreshCcw,
};

function FilterSection({ title, icon, children, defaultOpen = true }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="filter-group">
      <button className="filter-title" onClick={() => setOpen(!open)} aria-expanded={open}>
        {icon}
        <span>{title}</span>
        <ChevronDown size={15} className={`chevron ${open ? "" : "rotated"}`} />
      </button>
      <div className={`filter-items ${open ? "" : "hidden"}`}>{children}</div>
    </div>
  );
}

function FilterItem({ active, onClick, icon, label, count }) {
  return (
    <button className={`filter-item ${active ? "active" : ""}`} onClick={onClick} aria-pressed={active}>
      {active && <span className="active-bar" />}
      {icon}
      <span className="filter-label">{label}</span>
      {count !== undefined && <span className="filter-count">{count}</span>}
    </button>
  );
}

function TicketFilters({ onClose }) {
  const {
    tickets,
    agents,
    filters,
    updateFilter,
    clearFilters,
    savedFilters,
    saveCurrentFilter,
    applySavedFilter,
    deleteSavedFilter,
  } = useTickets();
  const [newName, setNewName] = useState("");
  const [nameError, setNameError] = useState("");
  const [showSaveForm, setShowSaveForm] = useState(false);

  const countBy = (key, value) => tickets.filter((t) => t[key] === value).length;
  const hasFilters = ["status", "priority", "agent", "category"].some((k) => filters[k] !== "All");

  const isSavedActive = (saved) =>
    ["status", "priority", "agent", "category"].every((k) => (saved.filters[k] || "All") === filters[k]);

  function handleSave(e) {
    e.preventDefault();
    const name = newName.trim();
    if (!name) return setNameError("Please enter a name.");
    if (savedFilters.some((f) => f.name.toLowerCase() === name.toLowerCase())) {
      return setNameError("A view with this name already exists.");
    }
    saveCurrentFilter(name);
    setNewName("");
    setNameError("");
    setShowSaveForm(false);
  }

  return (
    <div className="filters">
      <div className="pane-head">
        <h2>Tickets</h2>
        <button className="icon-btn" onClick={onClose} aria-label="Hide filters" title="Hide filters">
          <PanelLeftClose size={17} />
        </button>
      </div>

      <div className="filters-body">
        {hasFilters && (
          <button className="clear-filters" onClick={clearFilters}>
            <X size={14} /> Clear all filters
          </button>
        )}

        <FilterSection title="Views" icon={<Layers size={15} />}>
          <FilterItem
            active={filters.status === "All"}
            onClick={() => updateFilter("status", "All")}
            icon={<Layers size={16} />}
            label="All Tickets"
            count={tickets.length}
          />
          {STATUSES.map((status) => {
            const Icon = STATUS_ICONS[status];
            return (
              <FilterItem
                key={status}
                active={filters.status === status}
                onClick={() => updateFilter("status", status)}
                icon={<Icon size={16} />}
                label={status}
                count={countBy("status", status)}
              />
            );
          })}
        </FilterSection>

        <FilterSection title="Saved views" icon={<Bookmark size={15} />}>
          {savedFilters.map((saved) => (
            <div key={saved.id} className="saved-row">
              <FilterItem
                active={isSavedActive(saved)}
                onClick={() => applySavedFilter(saved)}
                icon={<Bookmark size={16} />}
                label={saved.name}
              />
              <button
                className="icon-btn small saved-delete"
                onClick={() => deleteSavedFilter(saved.id)}
                aria-label={`Delete view ${saved.name}`}
              >
                <X size={13} />
              </button>
            </div>
          ))}

          {showSaveForm ? (
            <form className="save-form" onSubmit={handleSave} noValidate>
              <input
                autoFocus
                value={newName}
                maxLength={24}
                onChange={(e) => {
                  setNewName(e.target.value);
                  setNameError("");
                }}
                placeholder="View name"
                aria-label="View name"
                aria-invalid={!!nameError}
              />
              <button className="btn btn-primary btn-sm" type="submit">
                Save
              </button>
              {nameError && <p className="error-text">{nameError}</p>}
            </form>
          ) : (
            <button className="filter-item add-view" onClick={() => setShowSaveForm(true)} disabled={!hasFilters}>
              <BookmarkPlus size={16} />
              <span className="filter-label">{hasFilters ? "Save current view" : "Pick filters to save a view"}</span>
            </button>
          )}
        </FilterSection>

        <FilterSection title="Categories" icon={<CreditCard size={15} />}>
          {CATEGORIES.map((category) => {
            const Icon = CATEGORY_ICONS[category];
            const active = filters.category === category;
            return (
              <FilterItem
                key={category}
                active={active}
                onClick={() => updateFilter("category", active ? "All" : category)}
                icon={<Icon size={16} />}
                label={category}
                count={countBy("category", category)}
              />
            );
          })}
        </FilterSection>

        <FilterSection title="Priority" icon={<Flag size={15} />}>
          {[...PRIORITIES].reverse().map((priority) => {
            const active = filters.priority === priority;
            return (
              <FilterItem
                key={priority}
                active={active}
                onClick={() => updateFilter("priority", active ? "All" : priority)}
                icon={<Flag size={16} fill="currentColor" className={`flag-${toSlug(priority)}`} />}
                label={priority}
                count={countBy("priority", priority)}
              />
            );
          })}
        </FilterSection>

        <FilterSection title="Agents" icon={<UserX size={15} />} defaultOpen={false}>
          {agents.map((agent) => {
            const active = filters.agent === agent.id;
            return (
              <FilterItem
                key={agent.id}
                active={active}
                onClick={() => updateFilter("agent", active ? "All" : agent.id)}
                icon={<Avatar name={agent.name} size={22} status={agent.status} />}
                label={agent.name}
                count={countBy("agentId", agent.id)}
              />
            );
          })}
          <FilterItem
            active={filters.agent === "none"}
            onClick={() => updateFilter("agent", filters.agent === "none" ? "All" : "none")}
            icon={<UserX size={16} />}
            label="Unassigned"
            count={countBy("agentId", null)}
          />
        </FilterSection>
      </div>
    </div>
  );
}

export default TicketFilters;
