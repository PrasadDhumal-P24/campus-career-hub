import { useState } from "react";
import { IMG } from "../data/constants";
import { sendContactMessage } from "../services/contactService";
import { isEmail } from "../utils/format";
import { Button, Empty, Field, PageHero, Reveal } from "../components/UI";

export function Recruiters() {
  const steps = [
    ["1. Create an account", "Register with your organisation name."],
    ["2. Post an opportunity", "Fill a simple form with role, type, field and deadline."],
    ["3. Manage listings", "Edit or remove your listings from the dashboard."]
  ];
  return (
    <>
      <PageHero title="For recruiters" sub="Post opportunities and manage your listings in one place." img={IMG.office} alt="Professional team working in an office" />
      <div className="wrap sec">
        <div className="grid3">
          {steps.map(([title, text], index) => (
            <Reveal key={title} delay={index * 100}><div className="card"><h3>{title}</h3><p className="muted">{text}</p></div></Reveal>
          ))}
        </div>
        <p className="muted">Recruiter accounts and company verification are still being built. The dashboard currently manages all listings.</p>
        <div className="row">
          <Button to="/recruiter/dashboard">Open dashboard</Button>
          <Button to="/recruiter/post" variant="ghost">Post an opportunity</Button>
          <Button to="/recruiter/register" variant="ghost">Register</Button>
        </div>
      </div>
    </>
  );
}

export function About() {
  return (
    <>
      <PageHero title="About Campus Career Hub" sub="Opportunities for students from every stream." img={IMG.meeting} alt="People collaborating in a meeting" />
      <div className="wrap sec grid2">
        <Reveal><div className="card">
          <h3>Our purpose</h3>
          <p className="muted">Many job boards focus on IT. Campus Career Hub helps BSc, BCom, BA, BCA, BBA and engineering students find roles in marketing, finance, HR, teaching, design and more.</p>
          <h3>For students</h3>
          <p className="muted">Search, filter, save and continue to the original application page.</p>
        </div></Reveal>
        <Reveal delay={120}><div className="card">
          <h3>For recruiters</h3>
          <p className="muted">Publish and manage opportunities from a simple dashboard.</p>
          <h3>Project status</h3>
          <p className="muted">This is a portfolio project in active development. Verified live job feeds and application tracking are not available.</p>
          <Button to="/jobs">Explore Jobs</Button>
        </div></Reveal>
      </div>
    </>
  );
}

export function Contact() {
  const [values, setValues] = useState({ name: "", email: "", message: "" });
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState({ type: "", text: "" });
  const [sending, setSending] = useState(false);
  const set = (key) => (event) => setValues({ ...values, [key]: event.target.value });

  async function submit(event) {
    event.preventDefault();
    const next = {};
    if (values.name.trim().length < 2) next.name = "Enter your name.";
    if (!isEmail(values.email)) next.email = "Enter a valid email.";
    if (values.message.trim().length < 10) next.message = "Write at least 10 characters.";
    setErrors(next);
    setStatus({ type: "", text: "" });
    if (Object.keys(next).length) return;

    setSending(true);
    try {
      const text = await sendContactMessage(values);
      setStatus({ type: "ok", text });
      setValues({ name: "", email: "", message: "" });
    } catch (error) {
      setStatus({ type: "error", text: error.message });
    } finally {
      setSending(false);
    }
  }

  return (
    <>
      <PageHero title="Contact" sub="Questions or feedback about the project? Send a message." img={IMG.desk} alt="Person working at a desk" />
      <div className="wrap sec">
        <form className="card form" onSubmit={submit} noValidate>
          <Field label="Name" error={errors.name}><input value={values.name} onChange={set("name")} autoComplete="name" /></Field>
          <Field label="Email" error={errors.email}><input type="email" value={values.email} onChange={set("email")} autoComplete="email" /></Field>
          <Field label="Message" error={errors.message}><textarea rows="5" value={values.message} onChange={set("message")} /></Field>
          <button className="btn" type="submit" disabled={sending}>{sending ? "Sending…" : "Send message"}</button>
          {status.text && <p role="status" className={status.type === "ok" ? "success" : "fail"}>{status.text}</p>}
        </form>
      </div>
    </>
  );
}

export const NotFound = () => (
  <div className="wrap sec"><Empty title="Page not found" text="That page does not exist."><Button to="/">Go home</Button></Empty></div>
);
