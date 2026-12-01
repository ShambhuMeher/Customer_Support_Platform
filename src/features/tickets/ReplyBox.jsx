import { useRef, useState } from "react";
import { FileText, MessageSquareText, Paperclip, Send, Smile, StickyNote, X } from "lucide-react";
import { useTickets } from "./ticketStore";
import cannedResponses from "../../data/cannedResponses.json";
import Popover from "../../components/Popover";
import { formatSize } from "../../utils/format";

const MAX_LENGTH = 1000;
const MAX_FILES = 3;
const MAX_FILE_SIZE = 5 * 1024 * 1024;
const EMOJIS = ["😀", "😊", "🙏", "👍", "👋", "🎉", "✅", "🚀", "💡", "❤️", "😅", "🙌"];

function ReplyBox({ ticket }) {
  const { replyToCustomer, addNote, getCustomer, draft, setDraft } = useTickets();

  const [text, setText] = useState(draft?.ticketId === ticket.id ? draft.text : "");
  const [mode, setMode] = useState("reply");
  const [files, setFiles] = useState([]);
  const [error, setError] = useState("");
  const fileInput = useRef(null);
  const textarea = useRef(null);

  const firstName = getCustomer(ticket.customerId)?.name.split(" ")[0] || "there";

  function insertText(value) {
    setText((old) => (old ? `${old} ${value}` : value));
    setError("");
    textarea.current?.focus();
  }

  function handleFiles(e) {
    const picked = Array.from(e.target.files);
    e.target.value = "";

    if (files.length + picked.length > MAX_FILES) {
      setError(`You can attach up to ${MAX_FILES} files.`);
      return;
    }
    const tooBig = picked.find((f) => f.size > MAX_FILE_SIZE);
    if (tooBig) {
      setError(`"${tooBig.name}" is larger than 5 MB.`);
      return;
    }
    setFiles([...files, ...picked.map((f) => ({ name: f.name, size: f.size }))]);
    setError("");
  }

  function handleSubmit(e) {
    e.preventDefault();

    const value = text.trim();
    if (!value && files.length === 0) return setError("Message cannot be empty.");
    if (value.length > MAX_LENGTH) return setError(`Message is too long (max ${MAX_LENGTH} characters).`);

    if (mode === "reply") replyToCustomer(ticket.id, value, files);
    else addNote(ticket.id, value, files);

    setText("");
    setFiles([]);
    setError("");
    if (draft?.ticketId === ticket.id) setDraft(null);
  }

  function handleKeyDown(e) {
    if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) handleSubmit(e);
  }

  return (
    <form className={`reply-box ${mode === "note" ? "note-mode" : ""}`} onSubmit={handleSubmit} noValidate>
      <div className="reply-tabs" role="tablist">
        <button type="button" role="tab" aria-selected={mode === "reply"} className={mode === "reply" ? "active" : ""} onClick={() => setMode("reply")}>
          <Send size={14} /> Reply to customer
        </button>
        <button type="button" role="tab" aria-selected={mode === "note"} className={mode === "note" ? "active" : ""} onClick={() => setMode("note")}>
          <StickyNote size={14} /> Internal note
        </button>
      </div>

      <div className="reply-input">
        <label htmlFor="reply-text" className="sr-only">
          {mode === "reply" ? "Reply message" : "Internal note"}
        </label>
        <textarea
          id="reply-text"
          ref={textarea}
          rows={3}
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            if (error) setError("");
          }}
          onKeyDown={handleKeyDown}
          placeholder={mode === "reply" ? `Write a reply to ${firstName}...` : "Write a note only your team can see..."}
          aria-invalid={!!error}
          aria-describedby="reply-error"
        />

        {files.length > 0 && (
          <ul className="file-chips">
            {files.map((f, i) => (
              <li key={f.name + i}>
                <FileText size={14} />
                <span>{f.name}</span>
                <small>{formatSize(f.size)}</small>
                <button type="button" onClick={() => setFiles(files.filter((_, j) => j !== i))} aria-label={`Remove ${f.name}`}>
                  <X size={12} />
                </button>
              </li>
            ))}
          </ul>
        )}

        <div className="reply-tools">
          <input ref={fileInput} type="file" multiple hidden onChange={handleFiles} />
          <button type="button" className="icon-btn" onClick={() => fileInput.current.click()} title="Attach files (max 3, 5 MB each)" aria-label="Attach files">
            <Paperclip size={17} />
          </button>

          <Popover label="Insert emoji" button={<Smile size={17} />} placement="top-left">
            {(close) => (
              <div className="emoji-grid">
                {EMOJIS.map((emoji) => (
                  <button
                    key={emoji}
                    type="button"
                    onClick={() => {
                      insertText(emoji);
                      close();
                    }}
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            )}
          </Popover>

          <Popover label="Templates" showLabel button={<MessageSquareText size={17} />} placement="top-left" buttonClass="icon-btn with-text">
            {(close) => (
              <div className="menu canned">
                <p className="menu-title">Canned responses</p>
                {cannedResponses.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    className="menu-item column"
                    onClick={() => {
                      setText(c.text.replace("{name}", firstName));
                      setError("");
                      close();
                    }}
                  >
                    <strong>{c.title}</strong>
                    <small className="muted">{c.text.replace("{name}", firstName)}</small>
                  </button>
                ))}
              </div>
            )}
          </Popover>
        </div>
      </div>

      <div className="reply-footer">
        <span id="reply-error" className={error ? "error-text" : "muted"}>
          {error || `${text.length}/${MAX_LENGTH} · Ctrl + Enter to send`}
        </span>
        <button type="submit" className="btn btn-primary">
          {mode === "reply" ? <Send size={15} /> : <StickyNote size={15} />}
          {mode === "reply" ? "Send Reply" : "Add Note"}
        </button>
      </div>
    </form>
  );
}

export default ReplyBox;
