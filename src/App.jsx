import { Navigate, Route, Routes, useNavigate } from "react-router-dom";
import { useTickets } from "./features/tickets/ticketStore";
import { useKeyboardShortcuts } from "./hooks/useKeyboardShortcuts";
import Sidebar from "./components/Sidebar";
import Toast from "./components/Toast";
import ShortcutsHelp from "./components/ShortcutsHelp";
import Dashboard from "./pages/Dashboard";
import TicketInbox from "./pages/TicketInbox";
import TicketDetails from "./pages/TicketDetails";
import Customers from "./pages/Customers";

function App() {
  const navigate = useNavigate();
  const { toggleTheme, toggleSidebar, setShortcutsOpen } = useTickets();

  useKeyboardShortcuts({
    "/": () => {
      navigate("/tickets");
      setTimeout(() => document.getElementById("ticket-search")?.focus(), 0);
    },
    d: () => navigate("/dashboard"),
    i: () => navigate("/tickets"),
    c: () => navigate("/customers"),
    t: toggleTheme,
    "[": toggleSidebar,
    "?": () => setShortcutsOpen(true),
  });

  return (
    <div className="app">
      <Sidebar />

      <main className="main">
        <Routes>
          <Route path="/" element={<Navigate to="/tickets" replace />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/tickets" element={<TicketInbox />} />
          <Route path="/tickets/:ticketId" element={<TicketDetails />} />
          <Route path="/customers" element={<Customers />} />
          <Route path="*" element={<Navigate to="/tickets" replace />} />
        </Routes>
      </main>

      <Toast />
      <ShortcutsHelp />
    </div>
  );
}

export default App;
