import {
  Check,
  Headphones,
  Inbox,
  Keyboard,
  LayoutDashboard,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  RotateCcw,
  Sun,
  Users,
} from "lucide-react";
import { useState } from "react";
import { useTickets } from "../features/tickets/ticketStore";
import Avatar from "./Avatar";
import Popover from "./Popover";
import Modal from "./Modal";

const NAV_ITEMS = [
  { page: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { page: "inbox", label: "Tickets", icon: Inbox },
  { page: "customers", label: "Customers", icon: Users },
];

const AGENT_STATUSES = ["online", "away", "offline"];

function Sidebar() {
  const {
    page,
    goTo,
    tickets,
    currentAgent,
    sidebarOpen,
    toggleSidebar,
    theme,
    toggleTheme,
    setShortcutsOpen,
    setAgentStatus,
    resetDemoData,
  } = useTickets();
  const [confirmReset, setConfirmReset] = useState(false);

  const unreadCount = tickets.filter((t) => t.unread).length;

  return (
    <aside className={`sidebar ${sidebarOpen ? "open" : "collapsed"}`}>
      <div className="sidebar-top">
        <div className="logo">
          <Headphones size={20} />
        </div>
        <span className="brand">SupportDesk</span>
        <button
          className="icon-btn sidebar-toggle"
          onClick={toggleSidebar}
          aria-label={sidebarOpen ? "Collapse sidebar" : "Expand sidebar"}
          title={sidebarOpen ? "Collapse sidebar  [" : "Expand sidebar  ["}
        >
          {sidebarOpen ? <PanelLeftClose size={18} /> : <PanelLeftOpen size={18} />}
        </button>
      </div>

      <p className="sidebar-title">Menu</p>
      <nav className="nav">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = page === item.page || (item.page === "inbox" && page === "details");

          return (
            <button
              key={item.page}
              className={`nav-item ${active ? "active" : ""}`}
              onClick={() => goTo(item.page)}
              title={item.label}
              aria-label={item.label}
              aria-current={active ? "page" : undefined}
            >
              <Icon size={19} />
              <span className="nav-label">{item.label}</span>
              {item.page === "inbox" && unreadCount > 0 && <span className="nav-count">{unreadCount}</span>}
            </button>
          );
        })}

        <button className="nav-item theme-mobile" onClick={toggleTheme} aria-label="Toggle dark mode">
          {theme === "dark" ? <Sun size={19} /> : <Moon size={19} />}
          <span className="nav-label">Theme</span>
        </button>
      </nav>

      <div className="sidebar-bottom">
        <button className="nav-item" onClick={() => setShortcutsOpen(true)} title="Keyboard shortcuts  ?">
          <Keyboard size={19} />
          <span className="nav-label">Shortcuts</span>
        </button>

        <button className="nav-item" onClick={toggleTheme} title="Toggle dark mode  t">
          {theme === "dark" ? <Sun size={19} /> : <Moon size={19} />}
          <span className="nav-label">{theme === "dark" ? "Light mode" : "Dark mode"}</span>
        </button>

        <button className="nav-item" onClick={() => setConfirmReset(true)} title="Reset demo data">
          <RotateCcw size={19} />
          <span className="nav-label">Reset demo data</span>
        </button>

        <Popover
          label="Change your status"
          placement="top-left"
          buttonClass="user-card"
          button={
            <>
              <Avatar name={currentAgent.name} size={34} status={currentAgent.status} />
              <span className="user-info">
                <strong>{currentAgent.name}</strong>
                <small className={`status-text text-${currentAgent.status}`}>{currentAgent.status}</small>
              </span>
            </>
          }
        >
          {(close) => (
            <div className="menu">
              <p className="menu-title">Set your status</p>
              {AGENT_STATUSES.map((status) => (
                <button
                  key={status}
                  className="menu-item"
                  onClick={() => {
                    setAgentStatus(currentAgent.id, status);
                    close();
                  }}
                >
                  <span className={`status-dot dot-${status}`} />
                  <span className="capitalize">{status}</span>
                  {currentAgent.status === status && <Check size={15} className="menu-check" />}
                </button>
              ))}
            </div>
          )}
        </Popover>
      </div>

      <Modal
        open={confirmReset}
        danger
        title="Reset demo data?"
        message="All your changes (replies, statuses, tags...) will be lost and the original mock data will be loaded."
        confirmText="Yes, reset"
        onCancel={() => setConfirmReset(false)}
        onConfirm={() => {
          resetDemoData();
          setConfirmReset(false);
        }}
      />
    </aside>
  );
}

export default Sidebar;
