import { useState } from "react";
import { ArrowDownWideNarrow, ArrowUpNarrowWide, CheckCircle2, ChevronLeft, ChevronRight, PanelLeftOpen, Trash2, UserPlus, X } from "lucide-react";
import { useTickets } from "../features/tickets/ticketStore";
import { useKeyboardShortcuts } from "../hooks/useKeyboardShortcuts";
import SearchBar from "../components/SearchBar";
import Modal from "../components/Modal";
import TicketFilters from "../features/tickets/TicketFilters";
import TicketList from "../features/tickets/TicketList";
import TicketPreview from "../features/tickets/TicketPreview";

const isWideScreen = () => window.innerWidth >= 1280;

function TicketInbox() {
  const {
    tickets,
    filters,
    updateFilter,
    getCustomer,
    getAgent,
    getTicket,
    selectedTicketId,
    selectTicket,
    openTicket,
    bulkChangeStatus,
    bulkAssignToMe,
    deleteTickets,
  } = useTickets();

  const [pageNumber, setPageNumber] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const [showFilters, setShowFilters] = useState(() => window.innerWidth >= 1024);
  const [checkedIds, setCheckedIds] = useState([]);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const search = filters.search.toLowerCase();

  const filtered = tickets.filter((ticket) => {
    const customerName = getCustomer(ticket.customerId)?.name || "";
    const matchesSearch =
      ticket.id.toLowerCase().includes(search) ||
      ticket.subject.toLowerCase().includes(search) ||
      customerName.toLowerCase().includes(search);

    const matchesStatus = filters.status === "All" || ticket.status === filters.status;
    const matchesPriority = filters.priority === "All" || ticket.priority === filters.priority;
    const matchesCategory = filters.category === "All" || ticket.category === filters.category;
    const matchesAgent =
      filters.agent === "All" ||
      (filters.agent === "none" ? ticket.agentId === null : ticket.agentId === filters.agent);

    return matchesSearch && matchesStatus && matchesPriority && matchesCategory && matchesAgent;
  });

  const sorted = [...filtered].sort((a, b) => {
    const diff = new Date(b.updatedAt) - new Date(a.updatedAt);
    return filters.sort === "latest" ? diff : -diff;
  });

  const totalPages = Math.max(1, Math.ceil(sorted.length / perPage));
  const currentPage = Math.min(pageNumber, totalPages);
  const visible = sorted.slice((currentPage - 1) * perPage, currentPage * perPage);

  const unread = tickets.filter((t) => t.unread).length;
  const preview = getTicket(selectedTicketId);

  function handleRowClick(id) {
    if (isWideScreen()) selectTicket(id);
    else openTicket(id);
  }

  const toggleCheck = (id) =>
    setCheckedIds((ids) => (ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]));

  function toggleAll() {
    const allChecked = visible.every((t) => checkedIds.includes(t.id));
    setCheckedIds(allChecked ? [] : visible.map((t) => t.id));
  }

  const activeIndex = visible.findIndex((t) => t.id === selectedTicketId);
  useKeyboardShortcuts({
    j: () => visible[activeIndex + 1] && selectTicket(visible[activeIndex + 1].id),
    k: () => activeIndex > 0 && selectTicket(visible[activeIndex - 1].id),
    Enter: () => selectedTicketId && openTicket(selectedTicketId),
    x: () => selectedTicketId && toggleCheck(selectedTicketId),
  });

  const chips = [];
  if (filters.status !== "All") chips.push({ key: "status", label: filters.status });
  if (filters.priority !== "All") chips.push({ key: "priority", label: `${filters.priority} priority` });
  if (filters.category !== "All") chips.push({ key: "category", label: filters.category });
  if (filters.agent !== "All")
    chips.push({ key: "agent", label: filters.agent === "none" ? "Unassigned" : getAgent(filters.agent)?.name });

  return (
    <div className="page page-full">
      <div className={`workspace ${showFilters ? "with-filters" : ""}`}>
        {showFilters && (
          <>
            <div className="drawer-backdrop" onClick={() => setShowFilters(false)} />
            <TicketFilters onClose={() => setShowFilters(false)} />
          </>
        )}

        <section className="list-pane">
          <div className="pane-head list-head">
            {!showFilters && (
              <button className="icon-btn bordered" onClick={() => setShowFilters(true)} aria-label="Show filters" title="Show filters">
                <PanelLeftOpen size={17} />
              </button>
            )}
            <div className="list-title">
              <h2>All Tickets</h2>
              <p className="muted small">
                {sorted.length} tickets · {unread} unread
              </p>
            </div>
            <div className="list-tools">
              <SearchBar
                id="ticket-search"
                value={filters.search}
                onChange={(value) => updateFilter("search", value)}
                placeholder="Search"
                hint="/"
              />
              <button
                className="icon-btn bordered"
                onClick={() => updateFilter("sort", filters.sort === "latest" ? "oldest" : "latest")}
                title={filters.sort === "latest" ? "Sorted: latest activity first" : "Sorted: oldest activity first"}
                aria-label="Change sort order"
              >
                {filters.sort === "latest" ? <ArrowDownWideNarrow size={17} /> : <ArrowUpNarrowWide size={17} />}
              </button>
            </div>
          </div>

          {chips.length > 0 && (
            <div className="chip-row">
              {chips.map((chip) => (
                <span key={chip.key} className="chip">
                  {chip.label}
                  <button onClick={() => updateFilter(chip.key, "All")} aria-label={`Remove filter ${chip.label}`}>
                    <X size={11} />
                  </button>
                </span>
              ))}
            </div>
          )}

          {checkedIds.length > 0 && (
            <div className="bulk-bar">
              <strong>{checkedIds.length} selected</strong>
              <button
                className="btn btn-sm btn-light"
                onClick={() => {
                  bulkChangeStatus(checkedIds, "Resolved");
                  setCheckedIds([]);
                }}
              >
                <CheckCircle2 size={14} /> Resolve
              </button>
              <button
                className="btn btn-sm btn-light"
                onClick={() => {
                  bulkAssignToMe(checkedIds);
                  setCheckedIds([]);
                }}
              >
                <UserPlus size={14} /> Assign to me
              </button>
              <button className="btn btn-sm btn-danger-light" onClick={() => setConfirmDelete(true)}>
                <Trash2 size={14} /> Delete
              </button>
              <button className="icon-btn" onClick={() => setCheckedIds([])} aria-label="Clear selection">
                <X size={16} />
              </button>
            </div>
          )}

          <div className="list-scroll">
            <TicketList
              tickets={visible}
              activeId={selectedTicketId}
              checkedIds={checkedIds}
              onRowClick={handleRowClick}
              onToggleCheck={toggleCheck}
              onToggleAll={toggleAll}
            />
          </div>

          <div className="pagination">
            <label className="rows-select">
              <span>Rows</span>
              <select
                value={perPage}
                onChange={(e) => {
                  setPerPage(Number(e.target.value));
                  setPageNumber(1);
                }}
              >
                <option value={5}>5</option>
                <option value={10}>10</option>
                <option value={20}>20</option>
              </select>
            </label>

            <div className="pages">
              <button className="btn btn-light btn-sm" disabled={currentPage === 1} onClick={() => setPageNumber(currentPage - 1)}>
                <ChevronLeft size={15} /> Previous
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
                <button
                  key={n}
                  className={`page-btn ${n === currentPage ? "active" : ""}`}
                  onClick={() => setPageNumber(n)}
                  aria-label={`Page ${n}`}
                  aria-current={n === currentPage ? "page" : undefined}
                >
                  {n}
                </button>
              ))}
              <button
                className="btn btn-light btn-sm"
                disabled={currentPage === totalPages}
                onClick={() => setPageNumber(currentPage + 1)}
              >
                Next <ChevronRight size={15} />
              </button>
            </div>
          </div>
        </section>

        <TicketPreview ticket={preview} />
      </div>

      <Modal
        open={confirmDelete}
        danger
        title={`Delete ${checkedIds.length} ticket(s)?`}
        message="The selected tickets and their conversations will be removed. This cannot be undone."
        confirmText="Yes, delete"
        onCancel={() => setConfirmDelete(false)}
        onConfirm={() => {
          deleteTickets(checkedIds);
          setCheckedIds([]);
          setConfirmDelete(false);
        }}
      />
    </div>
  );
}

export default TicketInbox;
