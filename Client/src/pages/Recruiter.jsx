import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useApp } from "../context/AppContext";
import { DOMAINS, MODES, TYPES } from "../data/constants";
import { useAsync } from "../hooks/useAsync";
import { deleteOpportunity, getMyOpportunities, saveOpportunity } from "../services/opportunityService";
import { isOpen, todayInput, toDateInput } from "../utils/format";
import { Badge, Button, Empty, Field, LoadState, Modal, Select, StatCard } from "../components/UI";

export function RecruiterDashboard() {
  const { recruiter } = useAuth();
  const { notify } = useApp();
  const { data, loading, error, reload } = useAsync(getMyOpportunities, []);
  const [target, setTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const list = data || [];

  async function confirmDelete() {
    setDeleting(true);
    try {
      await deleteOpportunity(target._id);
      notify("Listing deleted.");
      setTarget(null);
      reload();
    } catch (deleteError) {
      notify(deleteError.message, "warn");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="wrap sec">
      <div className="row between"><h1>{recruiter.organisation || "Recruiter dashboard"}</h1><Button to="/recruiter/post">Post opportunity</Button></div>
      <div className="grid3">
        <StatCard label="My listings" value={list.length} />
        <StatCard label="Open" value={list.filter(isOpen).length} />
        <StatCard label="Closed" value={list.filter((job) => !isOpen(job)).length} />
      </div>
      <h2>My listings</h2>
      <LoadState loading={loading && !data} error={error} onRetry={reload} />
      {!error && data && (list.length ? (
        <div className="list">
          {list.map((job) => (
            <div className="card row between" key={job._id}>
              <div>
                <h3><Link to={`/jobs/${job._id}`}>{job.title}</Link></h3>
                <p className="muted nomargin">{job.company}</p>
                <div className="badges"><Badge tone="red">{job.type}</Badge>{job.domain && <Badge>{job.domain}</Badge>}<Badge>{isOpen(job) ? "Open" : "Closed"}</Badge>{job.isDemo && <Badge>Demo</Badge>}</div>
              </div>
              <div className="row">
                <Button to={`/recruiter/edit/${job._id}`} variant="sm">Edit</Button>
                <Button variant="ghost sm" onClick={() => setTarget(job)}>Delete</Button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <Empty title="No listings yet" text="Post your first opportunity."><Button to="/recruiter/post">Post opportunity</Button></Empty>
      ))}
      {target && (
        <Modal title="Delete this listing?" onClose={() => setTarget(null)}>
          <p>“{target.title}” will be permanently removed.</p>
          <div className="row">
            <Button onClick={confirmDelete} disabled={deleting}>{deleting ? "Deleting…" : "Yes, delete"}</Button>
            <Button variant="ghost" onClick={() => setTarget(null)}>Cancel</Button>
          </div>
        </Modal>
      )}
    </div>
  );
}

const EMPTY_FORM = { title: "", company: "", type: "Internship", domain: "", mode: "", location: "", pay: "", deadline: "", eligibility: "", description: "", link: "" };

export function JobForm() {
  const { id } = useParams();
  const { recruiter } = useAuth();
  // Editing loads the recruiter's own listings, so other people's listings can never be opened here
  const mine = useAsync(() => (id ? getMyOpportunities() : Promise.resolve(null)), [id]);
  const existing = id ? mine.data?.find((job) => job._id === id) : null;

  if (id && !existing) {
    return (
      <div className="wrap sec">
        {mine.data ? (
          <Empty title="Listing not found" text="It may have been deleted, or it belongs to another account."><Button to="/recruiter/dashboard">Back to dashboard</Button></Empty>
        ) : <LoadState loading={mine.loading} error={mine.error} onRetry={mine.reload} />}
      </div>
    );
  }

  const initial = existing
    ? { ...EMPTY_FORM, ...Object.fromEntries(Object.keys(EMPTY_FORM).map((key) => [key, existing[key] ?? ""])), deadline: toDateInput(existing.deadline) }
    : { ...EMPTY_FORM, company: recruiter.organisation || "" };

  // key resets the form when switching between listings
  return <FormBody key={id || "new"} id={id} initial={initial} />;
}

function FormBody({ id, initial }) {
  const { notify } = useApp();
  const navigate = useNavigate();
  const [values, setValues] = useState(initial);
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState("");
  const [busy, setBusy] = useState(false);
  const set = (key) => (event) => setValues({ ...values, [key]: event.target.value });
  const choose = (key) => (value) => setValues({ ...values, [key]: value });

  async function submit(event) {
    event.preventDefault();
    const next = {};
    if (values.title.trim().length < 3) next.title = "Title needs at least 3 characters.";
    if (!values.company.trim()) next.company = "Enter the company name.";
    if (values.mode !== "Remote" && !values.location.trim()) next.location = "Enter a city (or choose Remote).";
    if (values.deadline && !id && values.deadline < todayInput()) next.deadline = "Choose a deadline that is today or later.";
    if (values.link && !/^https?:\/\/\S+$/i.test(values.link.trim())) next.link = "Link must start with http:// or https://";
    setErrors(next);
    setSubmitError("");
    if (Object.keys(next).length) return;

    setBusy(true);
    try {
      await saveOpportunity({ ...values, location: values.location.trim() || (values.mode === "Remote" ? "Remote" : "") }, id);
      notify(id ? "Listing updated." : "Listing posted.");
      navigate("/recruiter/dashboard");
    } catch (saveError) {
      setSubmitError(saveError.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="wrap sec">
      <form className="card form" onSubmit={submit} noValidate>
        <h1>{id ? "Edit opportunity" : "Post opportunity"}</h1>
        <Field label="Title" error={errors.title}><input value={values.title} onChange={set("title")} placeholder="e.g. Marketing Intern" maxLength={120} /></Field>
        <Field label="Company" error={errors.company}><input value={values.company} onChange={set("company")} maxLength={120} /></Field>
        <div className="formgrid">
          <Select label="Type" allLabel={null} value={values.type} onChange={choose("type")} options={TYPES} />
          <Select label="Field (optional)" value={values.domain} onChange={choose("domain")} options={DOMAINS} allLabel="Not set" />
          <Select label="Work mode (optional)" value={values.mode} onChange={choose("mode")} options={MODES} allLabel="Not set" />
          <Field label="City" error={errors.location}><input value={values.location} onChange={set("location")} maxLength={120} /></Field>
          <Field label="Pay (optional)"><input value={values.pay} onChange={set("pay")} maxLength={80} /></Field>
          <Field label="Apply by (optional)" error={errors.deadline}><input type="date" value={values.deadline} onChange={set("deadline")} /></Field>
        </div>
        <Field label="Who can apply (optional)"><input value={values.eligibility} onChange={set("eligibility")} maxLength={300} /></Field>
        <Field label="Description (optional)"><textarea rows="5" maxLength={2000} value={values.description} onChange={set("description")} /></Field>
        <Field label="Application link" error={errors.link}><input value={values.link} onChange={set("link")} placeholder="https://…" maxLength={500} /></Field>
        {submitError && <p role="alert" className="fail">{submitError}</p>}
        <div className="row">
          <button className="btn" type="submit" disabled={busy}>{busy ? "Saving…" : id ? "Save changes" : "Publish"}</button>
          <Button to="/recruiter/dashboard" variant="ghost">Cancel</Button>
        </div>
      </form>
    </div>
  );
}
