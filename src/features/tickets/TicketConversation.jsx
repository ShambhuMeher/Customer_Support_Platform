import { useEffect, useRef } from "react";
import { FileText, Info, Lock } from "lucide-react";
import { useTickets } from "./ticketStore";
import { formatDateTime, formatSize } from "../../utils/format";
import Avatar from "../../components/Avatar";
import ReplyBox from "./ReplyBox";

const REACTIONS = ["👍", "❤️", "😄", "🎉"];

function Message({ message, ticketId }) {
  const { toggleReaction } = useTickets();

  if (message.type === "system") {
    return (
      <div className="msg-system">
        <Info size={13} />
        {message.text} · {formatDateTime(message.time)}
      </div>
    );
  }

  const reactions = message.reactions || [];

  return (
    <div className={`msg msg-${message.type}`}>
      <Avatar name={message.author} size={32} />
      <div className="msg-body">
        <div className="msg-meta">
          <strong>{message.author}</strong>
          {message.type === "note" && (
            <span className="note-tag">
              <Lock size={11} /> Internal note
            </span>
          )}
          <span className="muted">{formatDateTime(message.time)}</span>
        </div>

        <div className="msg-bubble">
          {message.text}
          {message.attachments?.length > 0 && (
            <ul className="msg-files">
              {message.attachments.map((f, i) => (
                <li key={f.name + i}>
                  <FileText size={15} />
                  <span>{f.name}</span>
                  <small>{formatSize(f.size)}</small>
                </li>
              ))}
            </ul>
          )}

          <div className="reaction-bar" aria-label="Add reaction">
            {REACTIONS.map((emoji) => (
              <button key={emoji} onClick={() => toggleReaction(ticketId, message.id, emoji)} aria-label={`React ${emoji}`}>
                {emoji}
              </button>
            ))}
          </div>
        </div>

        {reactions.length > 0 && (
          <div className="reactions">
            {reactions.map((emoji) => (
              <button key={emoji} onClick={() => toggleReaction(ticketId, message.id, emoji)} title="Click to remove">
                {emoji} 1
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function TicketConversation({ ticket }) {
  const { draft } = useTickets();
  const listRef = useRef(null);

  const replyKey = draft?.ticketId === ticket.id ? draft.text : "empty";

  useEffect(() => {
    const box = listRef.current;
    if (box) box.scrollTo({ top: box.scrollHeight, behavior: "smooth" });
  }, [ticket.id, ticket.messages.length]);

  return (
    <div className="card conversation">
      <div className="card-title">
        <h3>Conversation</h3>
        <span className="muted">{ticket.messages.length} messages</span>
      </div>

      <div className="messages" ref={listRef}>
        {ticket.messages.map((message) => (
          <Message key={message.id} message={message} ticketId={ticket.id} />
        ))}
      </div>

      {ticket.status === "Closed" ? (
        <div className="closed-banner">
          <Lock size={16} /> This ticket is closed. Reopen it to send a reply.
        </div>
      ) : (
        <ReplyBox key={replyKey} ticket={ticket} />
      )}
    </div>
  );
}

export default TicketConversation;
