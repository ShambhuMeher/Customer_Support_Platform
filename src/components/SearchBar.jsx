import { Search, X } from "lucide-react";

function SearchBar({ id, value, onChange, placeholder = "Search...", hint }) {
  return (
    <div className="search-bar">
      <Search size={16} className="search-icon" />
      <input
        id={id}
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
      />
      {value ? (
        <button className="icon-btn small" onClick={() => onChange("")} aria-label="Clear search">
          <X size={14} />
        </button>
      ) : (
        hint && <kbd className="search-hint">{hint}</kbd>
      )}
    </div>
  );
}

export default SearchBar;
