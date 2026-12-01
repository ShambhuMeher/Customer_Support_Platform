import { createContext, useContext, useEffect, useState } from "react";
import ticketsData from "../../data/tickets.json";
import customersData from "../../data/customers.json";
import agentsData from "../../data/agents.json";
import { CURRENT_AGENT_ID } from "../../types";

const TicketContext = createContext(null);

let counter = 0;
const newId = () => `id-${Date.now()}-${counter++}`;
const now = () => new Date().toISOString();

const MOCK_NOW = new Date("2026-12-01T12:00:00").getTime();
const shift = Date.now() - MOCK_NOW;
const fresh = (date) => (date ? new Date(new Date(date).getTime() + shift).toISOString() : null);

function prepareTickets(list) {
  return list.map((t) => ({
    ...t,
    createdAt: fresh(t.createdAt),
    updatedAt: fresh(t.updatedAt),
    resolvedAt: fresh(t.resolvedAt),
    messages: t.messages.map((m) => ({ ...m, time: fresh(m.time) })),
    activity: t.activity.map((a) => ({ ...a, time: fresh(a.time) })),
  }));
}

const DEFAULT_FILTERS = {
  search: "",
  status: "All",
  priority: "All",
  agent: "All",
  category: "All",
  sort: "latest",
};

const DEFAULT_SAVED_FILTERS = [
  { id: "sf1", name: "My tickets", filters: { agent: CURRENT_AGENT_ID } },
  { id: "sf2", name: "Urgent issues", filters: { priority: "Urgent" } },
];

const CUSTOMER_REPLIES = [
  "Thanks for the quick reply! 🙏",
  "Okay, I'll try that now and let you know.",
  "That worked, thank you so much! 🎉",
  "Hmm, I'm still seeing the same issue.",
];

const STORAGE_KEY = "supportdesk-data-v2";

function loadSaved() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY));
  } catch {
    return null;
  }
}

const saved = loadSaved();

export function TicketProvider({ children }) {
  const [tickets, setTickets] = useState(saved?.tickets || prepareTickets(ticketsData));
  const [customers, setCustomers] = useState(saved?.customers || customersData);
  const [agents, setAgents] = useState(saved?.agents || agentsData);
  const [savedFilters, setSavedFilters] = useState(saved?.savedFilters || DEFAULT_SAVED_FILTERS);

  const [theme, setTheme] = useState(saved?.theme || "light");
  const [sidebarOpen, setSidebarOpen] = useState(saved?.sidebarOpen ?? false);
  const [page, setPage] = useState("inbox");
  const [selectedTicketId, setSelectedTicketId] = useState(null);
  const [selectedCustomerId, setSelectedCustomerId] = useState(customersData[0].id);
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [draft, setDraft] = useState(null);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 700);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ tickets, customers, agents, savedFilters, theme, sidebarOpen })
      );
    } catch {
      console.warn("Could not save data to localStorage");
    }
  }, [tickets, customers, agents, savedFilters, theme, sidebarOpen]);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  const getTicket = (id) => tickets.find((t) => t.id === id);
  const getCustomer = (id) => customers.find((c) => c.id === id);
  const getAgent = (id) => agents.find((a) => a.id === id);
  const currentAgent = getAgent(CURRENT_AGENT_ID);

  function showToast(message, type = "success") {
    const id = newId();
    setToasts((list) => [...list, { id, message, type }]);
    setTimeout(() => setToasts((list) => list.filter((t) => t.id !== id)), 3500);
  }

  const toggleTheme = () => setTheme((t) => (t === "dark" ? "light" : "dark"));
  const toggleSidebar = () => setSidebarOpen((open) => !open);
  const goTo = (newPage) => setPage(newPage);

  function markRead(ticketId) {
    setTickets((list) => list.map((t) => (t.id === ticketId && t.unread ? { ...t, unread: false } : t)));
  }

  function selectTicket(ticketId) {
    setSelectedTicketId(ticketId);
    markRead(ticketId);
  }

  function openTicket(ticketId) {
    selectTicket(ticketId);
    setPage("details");
  }

  function openCustomer(customerId) {
    setSelectedCustomerId(customerId);
    setPage("customers");
  }

  const updateFilter = (name, value) => setFilters((old) => ({ ...old, [name]: value }));
  const clearFilters = () => setFilters(DEFAULT_FILTERS);

  function saveCurrentFilter(name) {
    const { status, priority, agent, category } = filters;
    setSavedFilters((list) => [...list, { id: newId(), name, filters: { status, priority, agent, category } }]);
    showToast(`View "${name}" saved`);
  }

  const applySavedFilter = (saved) => setFilters({ ...DEFAULT_FILTERS, ...saved.filters });
  const deleteSavedFilter = (id) => setSavedFilters((list) => list.filter((f) => f.id !== id));

  function updateTicket(ticketId, changes, { message, activity } = {}) {
    const time = now();
    setTickets((list) =>
      list.map((t) => {
        if (t.id !== ticketId) return t;
        return {
          ...t,
          ...changes,
          updatedAt: time,
          messages: message ? [...t.messages, { id: newId(), time, ...message }] : t.messages,
          activity: activity ? [...t.activity, { id: newId(), time, ...activity }] : t.activity,
        };
      })
    );
  }

  function replyToCustomer(ticketId, text, attachments = []) {
    updateTicket(ticketId, {}, {
      message: { type: "agent", author: currentAgent.name, text, attachments },
      activity: { type: "reply", text: `${currentAgent.name} replied to the customer` },
    });
    showToast("Reply sent to customer");
    simulateCustomerReply(ticketId);
  }

  function simulateCustomerReply(ticketId) {
    const ticket = getTicket(ticketId);
    const customer = getCustomer(ticket?.customerId);
    if (!customer) return;

    const text = CUSTOMER_REPLIES[Math.floor(Math.random() * CUSTOMER_REPLIES.length)];

    setTimeout(() => {
      updateTicket(ticketId, { unread: true }, {
        message: { type: "customer", author: customer.name, text },
        activity: { type: "reply", text: `${customer.name} replied` },
      });
      showToast(`New message from ${customer.name} (${ticketId})`, "info");
    }, 6000);
  }

  function addNote(ticketId, text, attachments = []) {
    updateTicket(ticketId, {}, {
      message: { type: "note", author: currentAgent.name, text, attachments },
      activity: { type: "note", text: `${currentAgent.name} added an internal note` },
    });
    showToast("Internal note added");
  }

  function changeStatus(ticketId, newStatus, silent = false) {
    const ticket = getTicket(ticketId);
    if (!ticket || ticket.status === newStatus) return;

    const text = `Status changed from ${ticket.status} to ${newStatus}`;

    let type = "status";
    if (newStatus === "Resolved") type = "resolved";
    if (newStatus === "Closed") type = "closed";
    if (newStatus === "Open" && (ticket.status === "Resolved" || ticket.status === "Closed")) type = "reopened";

    updateTicket(
      ticketId,
      { status: newStatus, resolvedAt: newStatus === "Resolved" ? now() : ticket.resolvedAt },
      { message: { type: "system", author: "System", text }, activity: { type, text } }
    );
    if (!silent) showToast(`${ticketId} is now "${newStatus}"`);
  }

  function changePriority(ticketId, newPriority) {
    const ticket = getTicket(ticketId);
    if (!ticket || ticket.priority === newPriority) return;

    const text = `Priority changed from ${ticket.priority} to ${newPriority}`;
    updateTicket(
      ticketId,
      { priority: newPriority },
      { message: { type: "system", author: "System", text }, activity: { type: "priority", text } }
    );
    showToast(`Priority set to ${newPriority}`);
  }

  function assignAgent(ticketId, agentId, silent = false) {
    const ticket = getTicket(ticketId);
    if (!ticket || ticket.agentId === agentId) return;

    const agent = getAgent(agentId);
    const text = agent ? `Assigned to ${agent.name}` : "Ticket unassigned";
    updateTicket(
      ticketId,
      { agentId: agentId || null },
      { message: { type: "system", author: "System", text }, activity: { type: "assigned", text } }
    );
    if (!silent) showToast(text);
  }

  function deleteTickets(ids) {
    setTickets((list) => list.filter((t) => !ids.includes(t.id)));
    if (ids.includes(selectedTicketId)) setSelectedTicketId(null);
    showToast(ids.length === 1 ? `Ticket ${ids[0]} removed` : `${ids.length} tickets removed`);
  }

  function bulkChangeStatus(ids, status) {
    ids.forEach((id) => changeStatus(id, status, true));
    showToast(`${ids.length} ticket(s) marked as ${status}`);
  }

  function bulkAssignToMe(ids) {
    ids.forEach((id) => assignAgent(id, CURRENT_AGENT_ID, true));
    showToast(`${ids.length} ticket(s) assigned to you`);
  }

  function toggleReaction(ticketId, messageId, emoji) {
    setTickets((list) =>
      list.map((t) => {
        if (t.id !== ticketId) return t;
        return {
          ...t,
          messages: t.messages.map((m) => {
            if (m.id !== messageId) return m;
            const reactions = m.reactions || [];
            return {
              ...m,
              reactions: reactions.includes(emoji) ? reactions.filter((r) => r !== emoji) : [...reactions, emoji],
            };
          }),
        };
      })
    );
  }

  function addCustomerTag(customerId, tag) {
    setCustomers((list) => list.map((c) => (c.id === customerId ? { ...c, tags: [...c.tags, tag] } : c)));
    showToast(`Tag "${tag}" added`);
  }

  function removeCustomerTag(customerId, tag) {
    setCustomers((list) =>
      list.map((c) => (c.id === customerId ? { ...c, tags: c.tags.filter((t) => t !== tag) } : c))
    );
  }

  function setAgentStatus(agentId, status) {
    setAgents((list) => list.map((a) => (a.id === agentId ? { ...a, status } : a)));
    showToast(`Your status is now ${status}`, "info");
  }

  function resetDemoData() {
    setTickets(prepareTickets(ticketsData));
    setCustomers(customersData);
    setAgents(agentsData);
    setSavedFilters(DEFAULT_SAVED_FILTERS);
    setFilters(DEFAULT_FILTERS);
    setSelectedTicketId(null);
    showToast("Demo data has been reset");
  }

  const value = {
    tickets,
    customers,
    agents,
    currentAgent,
    savedFilters,
    theme,
    sidebarOpen,
    page,
    selectedTicketId,
    selectedCustomerId,
    filters,
    draft,
    shortcutsOpen,
    loading,
    toasts,
    getTicket,
    getCustomer,
    getAgent,
    showToast,
    toggleTheme,
    toggleSidebar,
    goTo,
    selectTicket,
    openTicket,
    openCustomer,
    markRead,
    setDraft,
    setShortcutsOpen,
    updateFilter,
    clearFilters,
    saveCurrentFilter,
    applySavedFilter,
    deleteSavedFilter,
    replyToCustomer,
    addNote,
    changeStatus,
    changePriority,
    assignAgent,
    deleteTickets,
    bulkChangeStatus,
    bulkAssignToMe,
    toggleReaction,
    addCustomerTag,
    removeCustomerTag,
    setAgentStatus,
    resetDemoData,
  };

  return <TicketContext.Provider value={value}>{children}</TicketContext.Provider>;
}

export function useTickets() {
  return useContext(TicketContext);
}
