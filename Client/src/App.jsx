import { useState, useEffect } from "react";
import OpportunityCard from "./components/OpportunityCard";
import "./App.css";
import {
  getOpportunities,
  saveOpportunity,
  deleteOpportunity
} from "./services/opportunityService";
import FilterBar from "./components/FilterBar";

function App() {
  const [opportunities, setOpportunities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [filter, setFilter] = useState("All");

  const [formData, setFormData] = useState({
    title: "",
    company: "",
    type: "Internship",
    location: "",
    deadline: "",
    link: ""
  });

  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");

  useEffect(() => {
    async function fetchData() {
      try {
        const data = await getOpportunities();
        setOpportunities(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, []);

  function handleChange(e) {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setFormError("");

    try {
      setSubmitting(true);

      const savedOpportunity = await saveOpportunity(
        formData,
        editingId
      );

      if (editingId) {
        setOpportunities((prev) =>
          prev.map((item) =>
            item._id === editingId ? savedOpportunity : item
          )
        );
      } else {
        setOpportunities((prev) => [
          savedOpportunity,
          ...prev
        ]);
      }

      setFormData({
        title: "",
        company: "",
        type: "Internship",
        location: "",
        deadline: "",
        link: ""
      });

      setEditingId(null);
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  function handleEdit(opportunity) {
    setEditingId(opportunity._id);
    setFormData({
      title: opportunity.title,
      company: opportunity.company,
      type: opportunity.type,
      location: opportunity.location || "",
      deadline: opportunity.deadline
        ? new Date(opportunity.deadline).toISOString().split("T")[0]
        : "",
      link: opportunity.link || ""
    });
  }

  async function handleDelete(id) {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this opportunity?"
    );

    if (!confirmDelete) return;

    try {
      await deleteOpportunity(id);

      setOpportunities((prev) =>
        prev.filter((item) => item._id !== id)
      );
    } catch (err) {
      setError(err.message);
    }
  }

  const filteredOpportunities =
    filter === "All"
      ? opportunities
      : opportunities.filter((item) => item.type === filter);

  return (
    <div className="app-container">
      <h1>Campus Career Hub</h1>

      <h2>Add New Opportunity</h2>

      <form className="opportunity-form" onSubmit={handleSubmit}>
        <input
          name="title"
          placeholder="Opportunity Title"
          value={formData.title}
          onChange={handleChange}
          required
        />

        <input
          name="company"
          placeholder="Company Name"
          value={formData.company}
          onChange={handleChange}
          required
        />

        <select
          name="type"
          value={formData.type}
          onChange={handleChange}
        >
          <option value="Internship">Internship</option>
          <option value="Full-time">Full-time</option>
          <option value="Part-time">Part-time</option>
        </select>

        <input
          name="location"
          placeholder="Location"
          value={formData.location}
          onChange={handleChange}
        />

        <input
          name="deadline"
          type="date"
          value={formData.deadline}
          onChange={handleChange}
        />

        <input
          name="link"
          placeholder="Application Link"
          value={formData.link}
          onChange={handleChange}
        />

        <button type="submit" disabled={submitting}>
          {submitting
            ? "Please wait..."
            : editingId
              ? "Update Opportunity"
              : "Add Opportunity"}
        </button>
      </form>

      {formError && <p>{formError}</p>}

      <h2>Available Opportunities</h2>

      <FilterBar filter={filter} setFilter={setFilter} />

      {loading && <p>Loading opportunities...</p>}
      {error && <p>{error}</p>}

      {!loading && !error && filteredOpportunities.length === 0 && (
        <div className="empty-state">
          <h3>No Opportunities Found</h3>
          <p>
            {opportunities.length === 0
              ? "There are no opportunities available yet."
              : "No opportunities match the selected filter."}
          </p>
          {filter !== "All" && (
            <button type="button" onClick={() => setFilter("All")}>
              Show All Opportunities
            </button>
          )}
        </div>
      )}

      {filteredOpportunities.map((item) => (
        <OpportunityCard
          key={item._id}
          opportunity={item}
          onEdit={handleEdit}
          onDelete={handleDelete}
        />
      ))}
    </div>
  );
}

export default App;
