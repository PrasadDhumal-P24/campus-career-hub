import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useApp } from "../context/AppContext";
import { AUTH_IS_MOCK } from "../services/authService";
import { IMG } from "../data/constants";
import { isEmail, isStrongPassword } from "../utils/format";
import { Field, Photo } from "../components/UI";

export default function Auth({ role, mode }) {
  const { login, register } = useAuth();
  const { notify } = useApp();
  const navigate = useNavigate();
  const location = useLocation();
  const isRegister = mode === "register";
  const label = role === "student" ? "Student" : "Recruiter";

  const [values, setValues] = useState({ name: "", organisation: "", email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState("");
  const [busy, setBusy] = useState(false);
  const set = (key) => (event) => setValues({ ...values, [key]: event.target.value });

  async function submit(event) {
    event.preventDefault();
    const next = {};
    if (isRegister && values.name.trim().length < 2) next.name = "Enter your name.";
    if (isRegister && role === "recruiter" && values.organisation.trim().length < 2) next.organisation = "Enter your organisation name.";
    if (!isEmail(values.email)) next.email = "Enter a valid email.";
    if (!isStrongPassword(values.password)) next.password = "Use 8+ characters with a letter and a number.";
    setErrors(next);
    setSubmitError("");
    if (Object.keys(next).length) return;

    setBusy(true);
    try {
      const payload = { ...values, name: values.name.trim(), organisation: values.organisation.trim() };
      if (isRegister) await register(role, payload); else await login(role, payload);
      notify(isRegister ? "Account created." : "Welcome back!");
      navigate(location.state?.from || `/${role}/dashboard`, { replace: true });
    } catch (error) {
      setSubmitError(error.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="wrap sec authgrid">
      <div className="imgcard tall">
        <Photo src={role === "student" ? IMG.professional : IMG.team} alt={role === "student" ? "Confident young professional" : "Recruiter team in discussion"} />
        <div className="shade" />
        <div className="cap"><h2>{label} {isRegister ? "registration" : "login"}</h2><p>{AUTH_IS_MOCK ? "Demo sign-in: any valid email and a password like demo1234 works. Real accounts arrive with the backend." : "Use your account details."}</p></div>
      </div>
      <form className="card form" onSubmit={submit} noValidate>
        {location.state?.from && <span className="badge">Please log in to continue</span>}
        {isRegister && <Field label="Full name" error={errors.name}><input value={values.name} onChange={set("name")} autoComplete="name" /></Field>}
        {isRegister && role === "recruiter" && <Field label="Organisation" error={errors.organisation}><input value={values.organisation} onChange={set("organisation")} autoComplete="organization" /></Field>}
        <Field label="Email" error={errors.email}><input type="email" value={values.email} onChange={set("email")} autoComplete="email" /></Field>
        <Field label="Password" error={errors.password}><input type="password" value={values.password} onChange={set("password")} autoComplete={isRegister ? "new-password" : "current-password"} /></Field>
        {submitError && <p role="alert" className="fail">{submitError}</p>}
        <button className="btn" type="submit" disabled={busy}>{busy ? "Please wait…" : isRegister ? "Create account" : "Log in"}</button>
        <p className="muted">
          {isRegister ? "Already registered?" : "New here?"}{" "}
          <Link to={`/${role}/${isRegister ? "login" : "register"}`}>{isRegister ? "Log in" : "Create an account"}</Link>
        </p>
      </form>
    </div>
  );
}
