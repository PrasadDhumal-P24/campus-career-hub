function OpportunityCard({ opportunity, onEdit, onDelete }) {
  return (
    <div className="opportunity-card" >

      <h3>{opportunity.title}</h3>

      <p>company: {opportunity.company} </p>
      <p>type: {opportunity.type} </p>
      <p>location: {opportunity.location} </p>

      <button
        className="edit-btn"
        onClick={() => onEdit(opportunity)}
      >
        Edit
      </button>

      <button
        className="delete-btn"
        onClick={() => onDelete(opportunity._id)}
      >
        Delete
      </button>

    </div>
  )
}

export default OpportunityCard;