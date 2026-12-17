import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useApp } from "../context/AppContext";
import { IMG } from "../data/constants";
import { useAsync } from "../hooks/useAsync";
import { getOpportunities } from "../services/opportunityService";
import { savedService } from "../services/savedService";
import { JobCard } from "../components/JobCard";
import { Button, Empty, Field, LoadState, Photo, StatCard } from "../components/UI";

export function StudentDashboard() {
  const { student, updateProfile } = useAuth();
  const { savedIds, notify } = useApp();
  const total = useAsync(() => getOpportunities({ limit: 1 }), []).data?.total;
  const [values, setValues] = useState({ name: student.name || "", stream: student.stream || "", city: student.city || "", skills: student.skills || "" });
  const [saving, setSaving] = useState(false);
  const set = (key) => (event) => setValues({ ...values, [key]: event.target.value });
  const filled = Object.values(values).filter((value) => value.trim()).length;

  async function submit(event) {
    event.preventDefault();
    if (values.name.trim().length < 2) { notify("Name is required.", "warn"); return; }
    setSaving(true);
    try {
      await updateProfile(values);
      notify("Profile updated.");
    } catch (error) {
      notify(error.message, "warn");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="wrap sec">
      <h1>Hi, {student.name}</h1>
      <div className="grid3">
        <StatCard label="Saved opportunities" value={savedIds.length} />
        <StatCard label="Profile complete" value={`${Math.round((filled / 4) * 100)}%`} />
        <StatCard label="Listings available" value={total ?? "…"} />
      </div>
      <div className="split">
        <form className="card form" onSubmit={submit} noValidate>
          <h2>My profile</h2>
          <Field label="Name"><input value={values.name} onChange={set("name")} maxLength={80} /></Field>
          <Field label="Email"><input value={student.email} readOnly /></Field>
          <Field label="Education / stream"><input placeholder="e.g. BSc Computer Science" value={values.stream} onChange={set("stream")} maxLength={120} /></Field>
          <Field label="City"><input value={values.city} onChange={set("city")} maxLength={80} /></Field>
          <Field label="Skills (comma separated)"><input value={values.skills} onChange={set("skills")} maxLength={300} /></Field>
          <button className="btn" type="submit" disabled={saving}>{saving ? "Saving…" : "Save profile"}</button>
        </form>
        <div className="imgcard tall">
          <Photo src={IMG.students} alt="Students studying together" /><div className="shade" />
          <div className="cap"><h3>Keep exploring</h3><div className="row"><Button to="/jobs">Explore Jobs</Button><Button to="/student/saved" variant="ghost">View saved</Button></div></div>
        </div>
      </div>
    </div>
  );
}

export function Saved() {
  const { savedIds } = useApp();
  // Reload the list whenever something is saved or removed
  const { data, loading, error, reload } = useAsync(() => savedService.list(), [savedIds.join(",")]);
  const list = data || [];
  return (
    <div className="wrap sec">
      <h1>Saved opportunities</h1>
      <LoadState loading={loading && !data} error={error} onRetry={reload} />
      {!error && data && (list.length ? (
        <div className="grid3">{list.map((job) => <JobCard key={job._id} job={job} />)}</div>
      ) : (
        <Empty title="Nothing saved yet" text="Save a role from the Jobs page and it will show here."><Button to="/jobs">Explore Jobs</Button></Empty>
      ))}
    </div>
  );
}
