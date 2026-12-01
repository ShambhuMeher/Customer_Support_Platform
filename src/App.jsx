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
  const { page, goTo, toggleTheme, toggleSidebar, setShortcutsOpen } = useTickets();

  useKeyboardShortcuts({
    "/": () => {
      goTo("inbox");
      setTimeout(() => document.getElementById("ticket-search")?.focus(), 0);
    },
    d: () => goTo("dashboard"),
    i: () => goTo("inbox"),
    c: () => goTo("customers"),
    t: toggleTheme,
    "[": toggleSidebar,
    "?": () => setShortcutsOpen(true),
  });

  return (
    <div className="app">
      <Sidebar />

      <main className="main">
        {page === "dashboard" && <Dashboard />}
        {page === "inbox" && <TicketInbox />}
        {page === "details" && <TicketDetails />}
        {page === "customers" && <Customers />}
      </main>

      <Toast />
      <ShortcutsHelp />
    </div>
  );
}

export default App;
