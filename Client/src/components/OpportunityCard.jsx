function OpportunityCard({ opportunity, onEdit, onDelete }) {
  return (
    <div className="opportunity-card">
      <h3>{opportunity.title}</h3>

      <p>Company: {opportunity.company}</p>
      <p>Type: {opportunity.type}</p>
      <p>Location: {opportunity.location}</p>

      <button
        className="edit-btn"
        type="button"
        onClick={() => onEdit(opportunity)}
      >
        Edit
      </button>

      <button
        className="delete-btn"
        type="button"
        onClick={() => onDelete(opportunity._id)}
      >
        Delete
      </button>
    </div>
  );
}

export default OpportunityCard;
