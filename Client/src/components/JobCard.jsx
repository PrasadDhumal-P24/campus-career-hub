import { Link, useLocation, useNavigate } from "react-router-dom";
import { useApp } from "../context/AppContext";
import { formatDate, isOpen } from "../utils/format";
import { Badge, Button, Reveal } from "./UI";

export function SaveButton({ id }) {
  const { savedIds, toggleSaved } = useApp();
  const navigate = useNavigate();
  const location = useLocation();
  const saved = savedIds.includes(id);

  async function handleClick() {
    if (!(await toggleSaved(id))) navigate("/student/login", { state: { from: location.pathname + location.search } });
  }

  return (
    <button className="btn ghost sm" type="button" aria-pressed={saved} onClick={handleClick}>
      {saved ? "Saved" : "Save"}
    </button>
  );
}

export function JobCard({ job }) {
  return (
    <Reveal as="article" className="card job">
      <div className="jhead">
        <span className="logo" aria-hidden="true">{job.company?.charAt(0)?.toUpperCase() || "C"}</span>
        <div>
          <h3><Link to={`/jobs/${job._id}`}>{job.title}</Link></h3>
          <p className="muted nomargin">{job.company}</p>
        </div>
      </div>
      <div className="badges">
        <Badge tone="red">{job.type}</Badge>
        {job.domain && <Badge>{job.domain}</Badge>}
        {job.mode && <Badge>{job.mode}</Badge>}
        {job.isDemo && <Badge>Demo listing</Badge>}
      </div>
      <p className="muted">{[job.location, job.pay].filter(Boolean).join(" · ")}</p>
      <p className="muted small">
        {job.deadline ? `Apply by ${formatDate(job.deadline)} · ` : ""}{isOpen(job) ? "Open" : "Closed"}
      </p>
      <div className="row">
        <Button to={`/jobs/${job._id}`} variant="sm">View details</Button>
        <SaveButton id={job._id} />
      </div>
    </Reveal>
  );
}
