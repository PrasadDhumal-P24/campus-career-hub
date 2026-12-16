import { useState } from "react";
import { useParams, useSearchParams } from "react-router-dom";
import { useApp } from "../context/AppContext";
import { DOMAINS, IMG, MODES, TYPES } from "../data/constants";
import { formatDate, isOpen } from "../utils/format";
import { JobCard, SaveButton } from "../components/JobCard";
import { Badge, Button, Empty, LoadState, Modal, PageHero, SearchBar, Select } from "../components/UI";

const KEYS = ["q", "type", "domain", "location", "mode"];

export function Jobs() {
  const { opportunities, loading, error, reload } = useApp();
  const [params, setParams] = useSearchParams();
  const filters = Object.fromEntries(KEYS.map((key) => [key, params.get(key) || ""]));

  const setFilter = (key, value) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value); else next.delete(key);
    setParams(next, { replace: true });
  };

  const cities = [...new Set(opportunities.map((job) => job.location).filter((city) => city && city !== "Not specified"))].sort();
  const query = filters.q.trim().toLowerCase();
  const list = opportunities.filter((job) =>
    (!filters.type || job.type === filters.type) &&
    (!filters.domain || job.domain === filters.domain) &&
    (!filters.location || job.location === filters.location) &&
    (!filters.mode || job.mode === filters.mode) &&
    (!query || [job.title, job.company, job.domain, job.location, job.eligibility].filter(Boolean).join(" ").toLowerCase().includes(query))
  );

  return (
    <>
      <PageHero title="Explore opportunities" sub="Search across fields, cities and opportunity types." img={IMG.students} alt="Students working together" />
      <div className="wrap sec">
        <SearchBar value={filters.q} onChange={(value) => setFilter("q", value)} />
        <div className="filters">
          <Select label="Type" value={filters.type} onChange={(v) => setFilter("type", v)} options={TYPES} />
          <Select label="Field" value={filters.domain} onChange={(v) => setFilter("domain", v)} options={DOMAINS} />
          <Select label="City" value={filters.location} onChange={(v) => setFilter("location", v)} options={cities} />
          <Select label="Work mode" value={filters.mode} onChange={(v) => setFilter("mode", v)} options={MODES} />
          <Button variant="ghost sm" onClick={() => setParams({}, { replace: true })}>Clear filters</Button>
        </div>
        <LoadState loading={loading} error={error} onRetry={reload} />
        {!loading && !error && (
          <>
            <p className="muted" aria-live="polite">{list.length} of {opportunities.length} listings shown</p>
            {list.length ? (
              <div className="grid3">{list.map((job) => <JobCard key={job._id} job={job} />)}</div>
            ) : (
              <Empty title="No matching opportunities" text="Try fewer filters or a different keyword.">
                <Button onClick={() => setParams({}, { replace: true })}>Clear all filters</Button>
              </Empty>
            )}
          </>
        )}
        <p className="muted small">Always review the destination website and verify details before applying.</p>
      </div>
    </>
  );
}

export function JobDetail() {
  const { id } = useParams();
  const { opportunities, loading, error, reload } = useApp();
  const [infoOpen, setInfoOpen] = useState(false);
  const job = opportunities.find((item) => item._id === id);

  if (!job) {
    return (
      <div className="wrap sec">
        {loading || error ? <LoadState loading={loading} error={error} onRetry={reload} /> : (
          <Empty title="Opportunity not found" text="It may have been removed."><Button to="/jobs">Back to jobs</Button></Empty>
        )}
      </div>
    );
  }

  return (
    <>
      <PageHero title={job.title} sub={[job.company, job.location].filter(Boolean).join(" · ")} img={IMG.office} alt="Modern office workspace" />
      <div className="wrap sec split">
        <div className="card">
          <div className="badges">
            <Badge tone="red">{job.type}</Badge>
            {job.domain && <Badge>{job.domain}</Badge>}
            {job.mode && <Badge>{job.mode}</Badge>}
            <Badge>{isOpen(job) ? "Open" : "Closed"}</Badge>
            {job.isDemo && <Badge>Demo listing</Badge>}
          </div>
          <h2>About this role</h2>
          <p>{job.description || "The employer has not added a description. Check the application page for full details."}</p>
          {job.eligibility && (<><h3>Who can apply</h3><p>{job.eligibility}</p></>)}
          {job.pay && (<><h3>Pay</h3><p>{job.pay}</p></>)}
          <p className="muted small">
            {job.createdAt ? `Posted ${formatDate(job.createdAt)}` : ""}{job.deadline ? ` · Apply by ${formatDate(job.deadline)}` : ""}
          </p>
        </div>
        <aside className="card">
          <h3>Interested?</h3>
          <div className="col">
            {job.link ? (
              job.isDemo
                ? <Button onClick={() => setInfoOpen(true)}>Apply</Button>
                : <Button href={job.link}>Apply on employer site</Button>
            ) : <p className="muted">No application link was provided for this listing.</p>}
            <SaveButton id={job._id} />
            <Button to="/jobs" variant="ghost">Back to jobs</Button>
          </div>
        </aside>
      </div>
      {infoOpen && (
        <Modal title="Demo listing" onClose={() => setInfoOpen(false)}>
          <p>This is a sample listing, so its apply link is only a placeholder. Real listings open the employer’s own application page.</p>
          <Button onClick={() => setInfoOpen(false)}>Got it</Button>
        </Modal>
      )}
    </>
  );
}
