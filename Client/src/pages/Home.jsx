import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { DOMAINS, IMG, TYPES } from "../data/constants";
import { useAsync } from "../hooks/useAsync";
import { getOpportunities } from "../services/opportunityService";
import { JobCard } from "../components/JobCard";
import { Button, LoadState, Photo, Reveal, SearchBar } from "../components/UI";

const STEPS = [
  ["1. Discover", "Search or filter by type, field and city."],
  ["2. Review", "Open a listing to see eligibility, pay and deadline."],
  ["3. Apply", "Save it, then continue to the employer’s own application page."]
];

const CATEGORIES = [
  ["Internship", "Internships", "Start with real tasks and learn on the job.", IMG.students, "Students working together"],
  ["Full-time", "Full-time Jobs", "Begin your career after graduation.", IMG.professional, "Young professional at work"],
  ["Part-time", "Part-time Roles", "Earn while you study, on flexible hours.", IMG.desk, "Person working at a desk"]
];

const ICONS = {
  jobs: <path d="M3 8h18v11H3zM9 8V5h6v3M3 13h18" />,
  fields: <path d="m12 3 9 5-9 5-9-5 9-5ZM3 13l9 5 9-5" />,
  types: <path d="M4 5h16v4H4zM4 11h16v4H4zM4 17h10" />
};

function StatIcon({ name }) {
  return <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">{ICONS[name]}</svg>;
}

// Counts up to `value` once; shows a dash until the number is known.
function CountUp({ value }) {
  const [shown, setShown] = useState(0);
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  useEffect(() => {
    if (typeof value !== "number" || reduced) return undefined;
    const start = performance.now();
    let frame;
    const tick = (now) => {
      const progress = Math.min((now - start) / 1200, 1);
      setShown(Math.round(value * (1 - (1 - progress) ** 3)));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value, reduced]);

  if (typeof value !== "number") return <>–</>;
  return <>{reduced ? value : shown}</>;
}

export default function Home() {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const featured = useAsync(() => getOpportunities({ limit: 3 }), []);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    const layer = document.querySelector(".hero-media");
    let frame;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => { if (layer) layer.style.transform = `translateY(${Math.min(window.scrollY * 0.15, 80)}px)`; });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => { window.removeEventListener("scroll", onScroll); cancelAnimationFrame(frame); };
  }, []);

  const goSearch = () => navigate(query.trim() ? `/jobs?q=${encodeURIComponent(query.trim())}` : "/jobs");
  const items = featured.data?.opportunities || [];
  const stats = [
    ["jobs", featured.data?.total, "Opportunities listed"],
    ["fields", DOMAINS.length, "Career fields"],
    ["types", TYPES.length, "Opportunity types"]
  ];

  return (
    <>
      <section className="hero">
        <div className="hero-media">
          <img className="hero-img" src={IMG.hero} alt="Smiling students walking across a college campus" width="767" height="732" fetchPriority="high" decoding="async" />
        </div>
        <span className="hero-glow" aria-hidden="true" />
        <span className="hero-slash" aria-hidden="true" />
        <div className="hero-in">
          <p className="pill"><span className="dot" aria-hidden="true" />Your career. Our mission.</p>
          <h1>Campus <em>Career Hub</em></h1>
          <p className="tag">Connect <i aria-hidden="true">•</i> Apply <i aria-hidden="true">•</i> Grow</p>
          <p className="lead">Find internships, jobs and part-time roles in every field, not just IT. Search, save and explore opportunities.</p>
          <SearchBar value={query} onChange={setQuery} onSubmit={goSearch} />
          <div className="row">
            <Button to="/jobs">Explore Jobs</Button>
            <Button to="/recruiters" variant="ghost">For Recruiters</Button>
          </div>
          <ul className="hero-stats">
            {stats.map(([icon, value, label]) => (
              <li key={label}>
                <StatIcon name={icon} />
                <span><strong><CountUp value={value} /></strong>{label}</span>
              </li>
            ))}
          </ul>
        </div>
        <p className="hero-kick">Kickstart your career journey</p>
      </section>

      <section className="sec wrap">
        <Reveal><h2>How it works</h2></Reveal>
        <div className="grid3">
          {STEPS.map(([title, text], index) => (
            <Reveal key={title} delay={index * 100}><div className="card"><h3>{title}</h3><p className="muted">{text}</p></div></Reveal>
          ))}
        </div>
      </section>

      <section className="sec wrap">
        <Reveal><h2>Explore career categories</h2></Reveal>
        <div className="grid3">
          {CATEGORIES.map(([type, label, text, image, alt], index) => (
            <Reveal key={type} delay={index * 100}>
              <Link className="imgcard" to={`/jobs?type=${encodeURIComponent(type)}`}>
                <Photo src={image} alt={alt} /><div className="shade" />
                <div className="cap"><h3>{label}</h3><p>{text}</p></div>
              </Link>
            </Reveal>
          ))}
        </div>
        <Reveal className="chips">
          {DOMAINS.map((domain) => <Link key={domain} className="chip" to={`/jobs?domain=${encodeURIComponent(domain)}`}>{domain}</Link>)}
        </Reveal>
      </section>

      <section className="sec wrap">
        <Reveal><h2>Latest opportunities</h2></Reveal>
        <LoadState loading={featured.loading && !featured.data} error={featured.error} onRetry={featured.reload} />
        {!featured.error && featured.data && (items.length ? (
          <div className="grid3">{items.map((job) => <JobCard key={job._id} job={job} />)}</div>
        ) : (
          <p className="muted">No listings yet. New opportunities will appear here.</p>
        ))}
        <Button to="/jobs" variant="ghost">See all opportunities</Button>
      </section>

      <section className="sec wrap split">
        <Reveal>
          <div className="imgcard tall"><Photo src={IMG.campus} alt="University campus building" /><div className="shade" /></div>
        </Reveal>
        <Reveal delay={120}>
          <h2>Why Campus Career Hub</h2>
          <ul className="ticks">
            <li>Built for every stream: BSc, BCom, BA, BCA, BBA, engineering and more.</li>
            <li>Simple filters for type, field, city and work mode.</li>
            <li>Save roles and come back to them later.</li>
            <li>Apply links point to the original source, never a middleman.</li>
          </ul>
        </Reveal>
      </section>

      <section className="sec wrap grid2">
        <Reveal>
          <div className="card"><h3>For students</h3><p className="muted">Build a profile, save roles and keep track of what you like.</p><Button to="/student/register">Create student account</Button></div>
        </Reveal>
        <Reveal delay={120}>
          <div className="imgcard">
            <Photo src={IMG.team} alt="Recruitment team meeting around a table" /><div className="shade" />
            <div className="cap"><h3>For recruiters</h3><p>Post and manage opportunities in one dashboard.</p><Button to="/recruiters">See how it works</Button></div>
          </div>
        </Reveal>
      </section>

      <section className="sec wrap">
        <Reveal><div className="cta"><h2>Ready to explore?</h2><p>Browse opportunities without signing up.</p><Button to="/jobs">Explore Jobs</Button></div></Reveal>
      </section>
    </>
  );
}
