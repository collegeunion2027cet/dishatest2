import { RotateCcw, Search, X } from 'lucide-react'

export default function SearchBar({ filters, onChange, onClear }) {
  const dirty = Boolean(
    filters.q ||
      filters.category ||
      filters.type ||
      filters.status ||
      filters.sort !== 'az',
  )
  return (
    <div className="search" role="search">
      <div className="search-input">
        <Search size={18} aria-hidden="true" />
        <input
          type="search"
          aria-label="Search events by name or keyword"
          placeholder="Search by name or keyword…"
          value={filters.q}
          onChange={(e) => onChange({ q: e.target.value })}
        />
        {filters.q && (
          <button
            type="button"
            onClick={() => onChange({ q: '' })}
            aria-label="Clear search"
          >
            <X size={16} />
          </button>
        )}
      </div>
      <select
        aria-label="Event type"
        value={filters.type}
        onChange={(e) => onChange({ type: e.target.value })}
      >
        <option value="">All types</option>
        <option value="individual">Individual</option>
        <option value="team">Team</option>
      </select>
      <select
        aria-label="Registration status"
        value={filters.status}
        onChange={(e) => onChange({ status: e.target.value })}
      >
        <option value="">Any status</option>
        <option value="open">Open</option>
        <option value="coming-soon">Coming soon</option>
        <option value="closed">Closed</option>
      </select>
      <select
        aria-label="Sort events"
        value={filters.sort}
        onChange={(e) => onChange({ sort: e.target.value })}
      >
        <option value="az">Name A–Z</option>
        <option value="za">Name Z–A</option>
        <option value="upcoming">Upcoming first</option>
      </select>
      <button
        type="button"
        className="btn btn-ghost btn-sm"
        onClick={onClear}
        disabled={!dirty}
      >
        <RotateCcw size={14} aria-hidden="true" /> Clear all
      </button>
    </div>
  )
}
