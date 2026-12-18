import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useApp } from "../context/AppContext";

const LINKS = [["/", "Home"], ["/jobs", "Jobs"], ["/recruiters", "For Recruiters"], ["/about", "About"], ["/contact", "Contact"]];

function CapIcon() {
  return (
    <svg className="brand-icon" viewBox="0 0 32 32" aria-hidden="true" focusable="false">
      <path d="M16 4 2 11l14 7 14-7-14-7Z" fill="currentColor" />
      <path d="M8 15.5v5.2c0 1.7 3.6 3.8 8 3.8s8-2.1 8-3.8v-5.2l-8 4-8-4Z" fill="currentColor" opacity=".85" />
      <path d="M28 12.5v8" stroke="#e0564f" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function Navbar() {
  const { student, recruiter, logout } = useAuth();
  const { notify } = useApp();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  const account = student
    ? [["/student/dashboard", "My Dashboard"], ["/student/saved", "Saved"]]
    : recruiter
      ? [["/recruiter/dashboard", "Dashboard"], ["/recruiter/post", "Post Opportunity"]]
      : [];

  return (
    <header className="nav">
      <div className="wrap bar">
        <Link to="/" className="brand" aria-label="Campus Career Hub home"><CapIcon />Campus<span>Career</span>Hub</Link>
        <button className="burger" type="button" aria-expanded={open} aria-controls="menu" onClick={() => setOpen(!open)}>
          {open ? "Close" : "Menu"}
        </button>
        <nav id="menu" className={open ? "open" : ""} aria-label="Main navigation" onClick={(event) => { if (event.target.closest("a, button")) setOpen(false); }}>
          {[...LINKS, ...account].map(([to, label]) => (
            <NavLink key={to} to={to} end={to === "/"}>{label}</NavLink>
          ))}
          {student || recruiter ? (
            <button className="btn sm" type="button" onClick={() => { logout(); notify("You are logged out."); navigate("/"); }}>Log out</button>
          ) : (
            <>
              <Link className="btn ghost sm" to="/student/login">Student Login</Link>
              <Link className="btn sm" to="/recruiter/login">Recruiter Login</Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="foot">
      <div className="wrap fgrid">
        <div>
          <strong className="brand">Campus<span>Career</span>Hub</strong>
          <p className="muted">Connect. Apply. Grow.</p>
          <p className="muted small">Always check the employer’s own site before you apply. Listings marked Demo are sample data.</p>
        </div>
        <div><h3>Explore</h3><Link to="/jobs">Jobs</Link><Link to="/about">About</Link><Link to="/contact">Contact</Link></div>
        <div><h3>Students</h3><Link to="/student/register">Create account</Link><Link to="/student/login">Login</Link><Link to="/student/saved">Saved</Link></div>
        <div><h3>Recruiters</h3><Link to="/recruiters">How it works</Link><Link to="/recruiter/register">Register</Link><Link to="/recruiter/dashboard">Dashboard</Link></div>
      </div>
    </footer>
  );
}
