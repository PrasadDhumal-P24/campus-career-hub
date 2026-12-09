function OpportunityCard({ opportunity, onEdit, onDelete }) {
  return (
    <article className="opportunity-card">
      <div className="opportunity-card-copy">
        <h3>{opportunity.title}</h3>
        <p>{opportunity.company} · {opportunity.type}</p>
        <p>{opportunity.location || "Location not specified"}</p>
      </div>
      <div className="opportunity-card-actions">
        <button className="edit-btn" type="button" onClick={() => onEdit(opportunity)}>
          Edit
        </button>
        <button className="delete-btn" type="button" onClick={() => onDelete(opportunity._id)}>
          Delete
        </button>
      </div>
    </article>
  );
}

export default OpportunityCard;
