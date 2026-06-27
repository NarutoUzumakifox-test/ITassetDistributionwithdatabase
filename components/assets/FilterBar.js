'use client';

import { ASSET_TYPES, DEPARTMENTS } from '@/lib/constants';

export default function FilterBar({
  search, onSearch,
  filterType, onFilterType,
  filterDept, onFilterDept,
  filterWarranty, onFilterWarranty,
  onClear, hasFilters,
}) {
  return (
    <div className="filter-bar">
      <div className="search-input-wrapper">
        <span className="search-icon">🔍</span>
        <input
          id="search-input"
          className="filter-input"
          type="text"
          placeholder="Search by Asset ID..."
          value={search}
          onChange={(e) => onSearch(e.target.value)}
        />
      </div>

      <div className="filter-divider" />

      <select
        id="filter-type"
        className="filter-select"
        value={filterType}
        onChange={(e) => onFilterType(e.target.value)}
      >
        <option value="">All Types</option>
        {ASSET_TYPES.map((t) => (
          <option key={t} value={t}>{t}</option>
        ))}
      </select>

     

      <select
        id="filter-warranty"
        className="filter-select"
        value={filterWarranty}
        onChange={(e) => onFilterWarranty(e.target.value)}
      >
        <option value="">All Statuses</option>
        <option value="active">Under Warranty</option>
        <option value="expired">Expired</option>
      </select>

      {hasFilters && (
        <button className="btn btn-secondary btn-sm" onClick={onClear} id="clear-filters-btn">
          ✕ Clear
        </button>
      )}
    </div>
  );
}
