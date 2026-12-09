import { useEffect, useMemo, useState } from "react";
import {
  BrowserRouter,
  Link,
  NavLink,
  Route,
  Routes,
  useLocation,
  useNavigate,
  useSearchParams
} from "react-router-dom";
import OpportunityCard from "./components/OpportunityCard";
import {
  getOpportunities,
  saveOpportunity,
  deleteOpportunity
} from "./services/opportunityService";
import "./App.css";

const INITIAL_FORM = {
  title: "",
  company: "",
  type: "Internship",
  location: "",
  deadline: "",
  link: ""
};

const OPPORTUNITY_TYPES = ["All", "Internship", "Full-time", "Part-time"];

function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  const navClass = ({ isActive }) => `nav-link${isActive ? " nav-link-active" : ""}`;

  return (
    <header className="site-header">
      <nav className="navbar container" aria-label="Main navigation">
        <Link className="brand" to="/" aria-label="Campus Career Hub home">
          <span className="brand-mark" aria-hidden="true">C</span>
          <span className="brand-name">Campus <strong>Career Hub</strong></span>
        </Link>

        <button
          className={`menu-toggle${menuOpen ? " menu-toggle-open" : ""}`}
          type="button"
          aria-label={menuOpen ? "Close navigation" : "Open navigation"}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((open) => !open)}
        >
          <span /><span /><span />
        </button>

        <div className={`nav-links${menuOpen ? " nav-open" : ""}`}>
          <NavLink end to="/" className={navClass}>Home</NavLink>
          <NavLink to="/jobs" className={navClass}>Jobs</NavLink>
          <NavLink to="/recruiters" className={navClass}>For Recruiters</NavLink>
          <NavLink to="/about" className={navClass}>About</NavLink>
          <NavLink to="/contact" className={navClass}>Contact</NavLink>
        </div>

        <Link className="button button-small nav-cta" to="/jobs">
          Explore Jobs <span aria-hidden="true">↗</span>
        </Link>
      </nav>
    </header>
  );
}

function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="container footer-main">
        <div className="footer-brand-block">
          <Link className="brand footer-brand" to="/">
            <span className="brand-mark" aria-hidden="true">C</span>
            <span className="brand-name">Campus <strong>Career Hub</strong></span>
          </Link>
          <p>A clearer place to discover jobs and internships for your next career step.</p>
        </div>

        <div className="footer-column">
          <h3>Explore</h3>
          <Link to="/jobs">Find opportunities</Link>
          <Link to="/recruiters">For recruiters</Link>
        </div>

        <div className="footer-column">
          <h3>Discover</h3>
          <Link to="/about">About the project</Link>
          <Link to="/contact">Contact</Link>
        </div>
      </div>
      <div className="container footer-bottom">
        <span>© {new Date().getFullYear()} Campus Career Hub</span>
        <span>Portfolio MVP · Built for discovery</span>
      </div>
    </footer>
  );
}

function PageIntro({ eyebrow, title, accent, description }) {
  return (
    <div className="page-intro">
      <span className="eyebrow">{eyebrow}</span>
      <h1>{title} <span>{accent}</span></h1>
      <p>{description}</p>
    </div>
  );
}

function HomePage({ opportunities, loading }) {
  const [search, setSearch] = useState("");
  const navigate = useNavigate();
  const companyCount = useMemo(
    () => new Set(opportunities.map((item) => item.company?.trim().toLowerCase()).filter(Boolean)).size,
    [opportunities]
  );

  function submitSearch(event) {
    event.preventDefault();
    const query = search.trim();
    navigate(query ? `/jobs?search=${encodeURIComponent(query)}` : "/jobs");
  }

  return (
    <>
      <main>
        <section className="hero-section">
          <div className="hero-image-layer" aria-hidden="true" />
          <div className="hero-overlay" aria-hidden="true" />
          <div className="container hero-content">
            <span className="eyebrow hero-eyebrow"><span className="eyebrow-dot" /> YOUR CAREER. OUR MISSION.</span>
            <h1>Campus <span>Career</span> Hub</h1>
            <p className="hero-tagline"><span>Connect</span><i /><span>Apply</span><i /><span>Grow</span></p>
            <p className="hero-description">
              Discover job and internship opportunities and take a confident next step in your career.
            </p>

            <form className="hero-search" onSubmit={submitSearch}>
              <span className="search-symbol" aria-hidden="true">⌕</span>
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search by role, company or location"
                aria-label="Search jobs by role, company or location"
              />
              <button className="button search-button" type="submit">Search Jobs <span aria-hidden="true">→</span></button>
            </form>

            <div className="hero-stats" aria-label="Current opportunity statistics">
              <div className="hero-stat"><strong>{loading ? "—" : opportunities.length}</strong><span>Available listings</span></div>
              <div className="hero-stat"><strong>{loading ? "—" : companyCount}</strong><span>Listed companies</span></div>
              <div className="hero-stat"><strong>3</strong><span>Opportunity types</span></div>
            </div>
          </div>
          <div className="hero-bottom-glow" aria-hidden="true" />
        </section>

        <section className="section section-how">
          <div className="container">
            <div className="section-heading centered-heading">
              <span className="eyebrow">A SIMPLE WAY FORWARD</span>
              <h2>Make your next move <span>with clarity.</span></h2>
              <p>Explore opportunities, understand the details and continue to the official application page.</p>
            </div>
            <div className="how-grid">
              <article className="info-card"><span className="card-index">01</span><span className="card-icon">⌕</span><h3>Discover</h3><p>Search roles by title, company, location or opportunity type.</p></article>
              <article className="info-card"><span className="card-index">02</span><span className="card-icon">▤</span><h3>Review</h3><p>Read the available listing details and check its application link.</p></article>
              <article className="info-card"><span className="card-index">03</span><span className="card-icon">↗</span><h3>Take the next step</h3><p>Continue to the external application page when a link is provided.</p></article>
            </div>
          </div>
        </section>

        <section className="section section-paths">
          <div className="container">
            <div className="section-heading centered-heading">
              <span className="eyebrow">FIND YOUR DIRECTION</span>
              <h2>Explore by <span>opportunity type.</span></h2>
              <p>Start with the kind of role that fits your current goals.</p>
            </div>
            <div className="path-grid">
              <Link className="path-card" to="/jobs?type=Internship"><span className="card-index">01</span><span className="card-icon">↗</span><h3>Internships</h3><p>Build practical experience and learn through real-world work.</p><span className="text-link">Explore internships →</span></Link>
              <Link className="path-card" to="/jobs?type=Full-time"><span className="card-index">02</span><span className="card-icon">▣</span><h3>Full-time roles</h3><p>Explore opportunities for your next professional chapter.</p><span className="text-link">Explore full-time roles →</span></Link>
              <Link className="path-card" to="/jobs?type=Part-time"><span className="card-index">03</span><span className="card-icon">◷</span><h3>Part-time roles</h3><p>Look for flexible opportunities alongside your studies.</p><span className="text-link">Explore part-time roles →</span></Link>
            </div>
            <div className="section-action"><Link className="button" to="/jobs">Browse all opportunities <span>→</span></Link></div>
          </div>
        </section>
      </main>
    </>
  );
}

function JobsPage({ opportunities, loading, error }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialType = OPPORTUNITY_TYPES.includes(searchParams.get("type")) ? searchParams.get("type") : "All";
  const [filter, setFilter] = useState(initialType);
  const [search, setSearch] = useState(searchParams.get("search") || "");

  useEffect(() => {
    const nextType = searchParams.get("type");
    setFilter(OPPORTUNITY_TYPES.includes(nextType) ? nextType : "All");
    setSearch(searchParams.get("search") || "");
  }, [searchParams]);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return opportunities.filter((item) => {
      const matchesType = filter === "All" || item.type === filter;
      const searchable = [item.title, item.company, item.location, item.type].filter(Boolean).join(" ").toLowerCase();
      return matchesType && (!query || searchable.includes(query));
    });
  }, [opportunities, filter, search]);

  function updateUrl(nextFilter = filter, nextSearch = search) {
    const params = {};
    if (nextFilter !== "All") params.type = nextFilter;
    if (nextSearch.trim()) params.search = nextSearch.trim();
    setSearchParams(params, { replace: true });
  }

  return (
    <main className="page-main">
      <div className="container page-container">
        <PageIntro eyebrow="OPPORTUNITY DIRECTORY" title="Find your next" accent="opportunity." description="Search current listings, narrow them down and review the application details." />

        <section className="jobs-panel" aria-label="Opportunity listings">
          <div className="jobs-toolbar">
            <div className="filter-tabs" aria-label="Filter by opportunity type">
              {OPPORTUNITY_TYPES.map((type) => (
                <button key={type} type="button" className={`filter-tab${filter === type ? " active" : ""}`} onClick={() => { setFilter(type); updateUrl(type, search); }}>{type}</button>
              ))}
            </div>
            <label className="jobs-search"><span aria-hidden="true">⌕</span><input type="search" placeholder="Search title, company or location" value={search} onChange={(event) => { setSearch(event.target.value); updateUrl(filter, event.target.value); }} /></label>
          </div>

          <div className="results-row"><span>{loading ? "Loading listings…" : `${filtered.length} ${filtered.length === 1 ? "opportunity" : "opportunities"} found`}</span><button className="clear-button" type="button" onClick={() => { setFilter("All"); setSearch(""); setSearchParams({}, { replace: true }); }}>Clear filters</button></div>

          {loading && <div className="state-panel"><span className="loading-dot" /> Loading opportunities…</div>}
          {!loading && error && <div className="state-panel state-error">{error}</div>}
          {!loading && !error && filtered.length === 0 && <div className="state-panel"><span className="empty-icon">⌕</span><h2>No matching opportunities</h2><p>Try another keyword or clear the selected filters.</p></div>}

          {!loading && !error && filtered.length > 0 && (
            <div className="job-grid">
              {filtered.map((item) => (
                <article className="job-card" key={item._id}>
                  <div className="job-card-top"><span className="job-type">{item.type}</span><span className="job-card-mark">{item.company?.charAt(0)?.toUpperCase() || "C"}</span></div>
                  <h2>{item.title}</h2>
                  <p className="job-company">{item.company}</p>
                  <div className="job-meta"><span>⌖ {item.location || "Location not specified"}</span>{item.deadline && <span>Apply by: {new Date(item.deadline).toLocaleDateString("en-IN")}</span>}</div>
                  <div className="job-card-footer"><span>Opportunity listing</span>{item.link ? <a className="job-apply-link" href={item.link} target="_blank" rel="noreferrer">View application ↗</a> : <span className="unavailable">Application link unavailable</span>}</div>
                </article>
              ))}
            </div>
          )}
        </section>
        <p className="page-footnote">Listings are provided for discovery. Always review the destination website and verify details before applying.</p>
      </div>
    </main>
  );
}

function RecruitersPage() {
  return (
    <main className="page-main">
      <div className="container page-container">
        <PageIntro eyebrow="FOR RECRUITERS" title="Connect with" accent="emerging talent." description="Campus Career Hub is being developed as a simple discovery space for student and early-career opportunities." />
        <section className="feature-layout">
          <div className="feature-visual recruiter-visual"><div className="visual-label">BUILD THE NEXT CONNECTION</div></div>
          <div className="feature-copy">
            <span className="eyebrow">CURRENT PROJECT STATUS</span>
            <h2>Make opportunities <span>easier to discover.</span></h2>
            <p>The current MVP supports opportunity listings and discovery. Recruiter accounts, company verification and self-service job posting are not available yet.</p>
            <ul className="check-list"><li>Browse the opportunity directory</li><li>Review role and company information</li><li>Continue through an available external application link</li></ul>
            <Link className="button" to="/jobs">View current listings <span>→</span></Link>
          </div>
        </section>
        <div className="notice-panel"><strong>Not live yet:</strong> Recruiter registration and direct job submission will be added only after authentication and verification are implemented.</div>
      </div>
    </main>
  );
}

function AboutPage() {
  return (
    <main className="page-main">
      <div className="container page-container">
        <PageIntro eyebrow="ABOUT CAMPUS CAREER HUB" title="A clearer path to" accent="what’s next." description="A student-focused portfolio project built to make exploring early-career opportunities simpler." />
        <section className="about-story">
          <div className="about-story-copy"><span className="eyebrow">OUR PURPOSE</span><h2>Bring learning and <span>opportunity closer.</span></h2><p>Campus Career Hub brings job and internship listings into one straightforward interface. Students can search by role, company, location and opportunity type, then review the information provided with each listing.</p><p>The current version is a portfolio MVP. It demonstrates the core opportunity discovery flow and a development-only listing management interface.</p><Link className="button" to="/jobs">Explore opportunities <span>→</span></Link></div>
          <div className="about-values"><article><span>01</span><h3>Clarity</h3><p>Simple navigation and readable listing information.</p></article><article><span>02</span><h3>Accessibility</h3><p>A responsive experience across desktop and mobile screens.</p></article><article><span>03</span><h3>Practicality</h3><p>Direct access to external application links when supplied.</p></article></div>
        </section>
        <div className="notice-panel"><strong>Project transparency:</strong> Authentication, verified live job feeds, student profiles and recruiter dashboards are future work—not current features.</div>
      </div>
    </main>
  );
}

function ContactPage() {
  return (
    <main className="page-main">
      <div className="container page-container contact-page">
        <PageIntro eyebrow="CONTACT" title="Let’s keep the" accent="conversation open." description="Thanks for taking an interest in Campus Career Hub." />
        <section className="contact-card">
          <span className="contact-symbol" aria-hidden="true">✉</span>
          <h2>Contact details are being set up.</h2>
          <p>A verified public contact address or enquiry form has not been configured in this MVP yet. We don't want to show a non-working form or invent a contact address.</p>
          <Link className="button" to="/jobs">Browse opportunities <span>→</span></Link>
        </section>
      </div>
    </main>
  );
}

function ManagePage({ opportunities, setOpportunities }) {
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");
  const [formMessage, setFormMessage] = useState("");

  function handleChange(event) {
    const { name, value } = event.target;
    setFormData((previous) => ({ ...previous, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setFormError("");
    setFormMessage("");
    try {
      setSubmitting(true);
      const saved = await saveOpportunity(formData, editingId);
      if (editingId) {
        setOpportunities((previous) => previous.map((item) => item._id === editingId ? saved : item));
        setFormMessage("Opportunity updated successfully.");
      } else {
        setOpportunities((previous) => [saved, ...previous]);
        setFormMessage("Opportunity added successfully.");
      }
      setFormData(INITIAL_FORM);
      setEditingId(null);
    } catch (error) {
      setFormError(error.message || "Unable to save this opportunity.");
    } finally {
      setSubmitting(false);
    }
  }

  function handleEdit(opportunity) {
    setEditingId(opportunity._id);
    setFormError("");
    setFormMessage("");
    setFormData({
      title: opportunity.title || "",
      company: opportunity.company || "",
      type: opportunity.type || "Internship",
      location: opportunity.location || "",
      deadline: opportunity.deadline ? new Date(opportunity.deadline).toISOString().slice(0, 10) : "",
      link: opportunity.link || ""
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleDelete(id) {
    if (!window.confirm("Are you sure you want to delete this opportunity?")) return;
    try {
      await deleteOpportunity(id);
      setOpportunities((previous) => previous.filter((item) => item._id !== id));
      setFormMessage("Opportunity deleted successfully.");
    } catch (error) {
      setFormError(error.message || "Unable to delete this opportunity.");
    }
  }

  return (
    <main className="page-main">
      <div className="container page-container manage-container">
        <PageIntro eyebrow="DEVELOPMENT TOOL" title="Opportunity" accent="management." description="Temporary listing management for local development and MVP testing." />
        <div className="notice-panel notice-warning"><strong>Important:</strong> This page has no login or role-based access. Do not expose it as a public production admin panel until authentication and authorization are implemented.</div>
        <section className="manage-panel">
          <h2>{editingId ? "Update opportunity" : "Add an opportunity"}</h2>
          <form className="opportunity-form" onSubmit={handleSubmit}>
            <label>Opportunity title<input name="title" value={formData.title} onChange={handleChange} placeholder="e.g. Frontend Developer Intern" required /></label>
            <label>Company name<input name="company" value={formData.company} onChange={handleChange} placeholder="Company name" required /></label>
            <label>Opportunity type<select name="type" value={formData.type} onChange={handleChange}><option>Internship</option><option>Full-time</option><option>Part-time</option></select></label>
            <label>Location<input name="location" value={formData.location} onChange={handleChange} placeholder="Remote / Pune / Mumbai" /></label>
            <label>Application deadline<input name="deadline" type="date" value={formData.deadline} onChange={handleChange} /></label>
            <label className="form-wide">Application URL<input name="link" type="url" value={formData.link} onChange={handleChange} placeholder="https://…" /></label>
            <div className="form-actions"><button className="button" type="submit" disabled={submitting}>{submitting ? "Saving…" : editingId ? "Update opportunity" : "Add opportunity"}</button>{editingId && <button className="button button-ghost" type="button" onClick={() => { setEditingId(null); setFormData(INITIAL_FORM); setFormError(""); setFormMessage(""); }}>Cancel edit</button>}</div>
          </form>
          {formError && <p className="form-feedback state-error">{formError}</p>}
          {formMessage && <p className="form-feedback state-success">{formMessage}</p>}
        </section>
        <section className="manage-list"><div className="section-heading"><span className="eyebrow">CURRENT DATABASE RECORDS</span><h2>Manage <span>listings.</span></h2></div>{opportunities.length === 0 ? <p className="state-panel">No opportunities available yet.</p> : opportunities.map((item) => <OpportunityCard key={item._id} opportunity={item} onEdit={handleEdit} onDelete={handleDelete} />)}</section>
      </div>
    </main>
  );
}

function NotFoundPage() {
  return <main className="page-main"><div className="container page-container not-found"><span className="eyebrow">404 · PAGE NOT FOUND</span><h1>This page doesn’t <span>exist.</span></h1><p>The link may be incorrect or the page may have moved.</p><Link className="button" to="/">Return home <span>→</span></Link></div></main>;
}

function AppContent() {
  const [opportunities, setOpportunities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    async function loadOpportunities() {
      try {
        const data = await getOpportunities();
        if (active) setOpportunities(Array.isArray(data) ? data : []);
      } catch (loadError) {
        if (active) setError(loadError.message || "Unable to load opportunities.");
      } finally {
        if (active) setLoading(false);
      }
    }
    loadOpportunities();
    return () => { active = false; };
  }, []);

  const location = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "auto" });
  }, [location.pathname]);

  return (
    <div className="site-shell">
      <SiteHeader />
      <Routes>
        <Route path="/" element={<HomePage opportunities={opportunities} loading={loading} />} />
        <Route path="/jobs" element={<JobsPage opportunities={opportunities} loading={loading} error={error} />} />
        <Route path="/recruiters" element={<RecruitersPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/manage" element={<ManagePage opportunities={opportunities} setOpportunities={setOpportunities} />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
      <SiteFooter />
    </div>
  );
}

export default function App() {
  return <BrowserRouter><AppContent /></BrowserRouter>;
}
