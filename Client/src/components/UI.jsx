import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useApp } from "../context/AppContext";

export function Photo({ src, alt, className = "" }) {
  return <div className={`photo ${className}`} style={{ "--img": `url("${src}")` }} role="img" aria-label={alt} />;
}

export function Reveal({ children, delay = 0, className = "", as: Tag = "div" }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return undefined;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setVisible(true);
        observer.disconnect();
      }
    }, { threshold: 0.1 });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <Tag ref={ref} className={`reveal ${visible ? "in" : ""} ${className}`} style={{ transitionDelay: `${delay}ms` }}>
      {children}
    </Tag>
  );
}

export function Button({ to, href, variant = "", children, ...rest }) {
  const className = `btn ${variant}`.trim();
  if (to) return <Link className={className} to={to} {...rest}>{children}</Link>;
  if (href) return <a className={className} href={href} target="_blank" rel="noopener noreferrer" {...rest}>{children}</a>;
  return <button className={className} type="button" {...rest}>{children}</button>;
}

export const Badge = ({ children, tone = "" }) => <span className={`badge ${tone}`.trim()}>{children}</span>;

export function Field({ label, error, children }) {
  return (
    <label className="field">
      <span>{label}</span>
      {children}
      {error && <em role="alert">{error}</em>}
    </label>
  );
}

export function Select({ label, value, onChange, options, allLabel = "All" }) {
  return (
    <Field label={label}>
      <select value={value} onChange={(event) => onChange(event.target.value)}>
        {allLabel !== null && <option value="">{allLabel}</option>}
        {options.map((option) => <option key={option}>{option}</option>)}
      </select>
    </Field>
  );
}

export function SearchBar({ value, onChange, onSubmit }) {
  return (
    <form className="search" role="search" onSubmit={(event) => { event.preventDefault(); onSubmit?.(); }}>
      <input
        type="search"
        aria-label="Search opportunities"
        placeholder="Search roles, skills or companies"
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
      <button className="btn" type="submit">Search</button>
    </form>
  );
}

export const Empty = ({ title, text, children }) => (
  <div className="card empty"><h3>{title}</h3><p className="muted">{text}</p>{children}</div>
);

export const StatCard = ({ label, value }) => (
  <div className="card stat"><strong>{value}</strong><span className="muted">{label}</span></div>
);

export function LoadState({ loading, error, onRetry }) {
  if (loading) return <div className="card empty" role="status"><span className="spinner" aria-hidden="true" /> Loading opportunities…</div>;
  if (error) {
    return (
      <div className="card empty" role="alert">
        <h3>Could not load opportunities</h3>
        <p className="muted">{error}</p>
        <Button onClick={onRetry}>Try again</Button>
      </div>
    );
  }
  return null;
}

export function Modal({ title, children, onClose }) {
  const ref = useRef(null);
  useEffect(() => {
    ref.current?.focus();
    const onKey = (event) => event.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="overlay" onClick={onClose}>
      <div className="modal card" ref={ref} tabIndex={-1} role="dialog" aria-modal="true" aria-label={title} onClick={(event) => event.stopPropagation()}>
        <h2>{title}</h2>
        {children}
      </div>
    </div>
  );
}

export function Toast() {
  const { toast } = useApp();
  return (
    <div className={`toast ${toast?.kind || ""} ${toast ? "on" : ""}`} role="status" aria-live="polite">
      {toast?.message}
    </div>
  );
}

export function PageHero({ title, sub, img, alt }) {
  return (
    <section className="pagehero">
      <Photo src={img} alt={alt} />
      <div className="shade" />
      <div className="wrap"><h1>{title}</h1><p>{sub}</p></div>
    </section>
  );
}
