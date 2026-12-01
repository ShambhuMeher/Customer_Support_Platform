import { useState } from "react";
import { BookOpen, Check, PenLine, Send, Sparkles } from "lucide-react";
import { useTickets } from "../tickets/ticketStore";
import suggestions from "../../data/aiSuggestions.json";

const confidenceFor = (ticketId) => 80 + (parseInt(ticketId.replace(/\D/g, ""), 10) % 18);

function AiSummary({ ticket }) {
  const { getCustomer, replyToCustomer, setDraft, openTicket } = useTickets();
  const [doneSteps, setDoneSteps] = useState([]);

  const suggestion = suggestions[ticket.category];
  const customer = getCustomer(ticket.customerId);
  const firstName = customer?.name.split(" ")[0] || "there";
  const reply = suggestion.reply.replace("{name}", firstName);
  const confidence = confidenceFor(ticket.id);
  const isClosed = ticket.status === "Closed";

  const toggleStep = (step) =>
    setDoneSteps((list) => (list.includes(step) ? list.filter((s) => s !== step) : [...list, step]));

  return (
    <section className="ai-box">
      <p className="ai-label">
        <Sparkles size={14} /> AI Summary
      </p>
      <h4>{ticket.subject}</h4>
      <p className="ai-text">{ticket.summary}</p>

      <div className="confidence">
        <span>Confidence score</span>
        <strong>{confidence}%</strong>
      </div>
      <div className="progress" role="progressbar" aria-valuenow={confidence} aria-valuemin={0} aria-valuemax={100}>
        <span style={{ width: `${confidence}%` }} />
      </div>

      <div className="suggest-card">
        <h5>Suggested Resolution</h5>
        <p className="muted small">Step-by-step recommended response</p>

        <ul className="steps">
          {suggestion.steps.map((step) => {
            const done = doneSteps.includes(step);
            return (
              <li key={step}>
                <button className={`step ${done ? "done" : ""}`} onClick={() => toggleStep(step)} aria-pressed={done}>
                  <span className="step-box">{done && <Check size={11} strokeWidth={3} />}</span>
                  {step}
                </button>
              </li>
            );
          })}
        </ul>

        <p className="muted small kb-title">
          <BookOpen size={13} /> Knowledge base references
        </p>
        <ul className="kb-links">
          {suggestion.kb.map((kb) => (
            <li key={kb.id}>
              <a href="#" onClick={(e) => e.preventDefault()}>
                {kb.id}: {kb.title}
              </a>
            </li>
          ))}
        </ul>

        <div className="ai-actions">
          <button
            className="btn btn-light"
            onClick={() => {
              setDraft({ ticketId: ticket.id, text: reply });
              openTicket(ticket.id);
            }}
            disabled={isClosed}
          >
            <PenLine size={15} /> Edit Before Sending
          </button>
          <button className="btn btn-primary" onClick={() => replyToCustomer(ticket.id, reply)} disabled={isClosed}>
            <Send size={15} /> Apply as Reply
          </button>
        </div>
      </div>
    </section>
  );
}

export default AiSummary;
