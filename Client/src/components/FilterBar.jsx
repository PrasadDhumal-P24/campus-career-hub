function FilterBar({ filter, setFilter }) {
  return (
    <div className="filter-buttons">
      <button type="button" onClick={() => setFilter("All")}>
        All
      </button>

      <button type="button" onClick={() => setFilter("Internship")}>
        Internship
      </button>

      <button type="button" onClick={() => setFilter("Full-time")}>
        Full-time
      </button>

      <button type="button" onClick={() => setFilter("Part-time")}>
        Part-time
      </button>
    </div>
  );
}

export default FilterBar;
