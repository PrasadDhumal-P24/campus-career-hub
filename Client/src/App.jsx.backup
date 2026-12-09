
import { useEffect, useMemo, useState } from "react";
import OpportunityCard from "./components/OpportunityCard";
import {
  getOpportunities,
  saveOpportunity,
  deleteOpportunity
} from "./services/opportunityService";
import "./App.css";
import "./LandingHero.css";

const initialForm = {
  title: "",
  company: "",
  type: "Internship",
  location: "",
  deadline: "",
  link: ""
};

const opportunityTypes = ["All", "Internship", "Full-time", "Part-time"];

function App() {
  const [opportunities, setOpportunities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);

  const [formData, setFormData] = useState(initialForm);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");
  const [formMessage, setFormMessage] = useState("");

  useEffect(() => {
    async function fetchOpportunities() {
      try {
        const data = await getOpportunities();
        setOpportunities(Array.isArray(data) ? data : []);
      } catch (err) {
        setError(err.message || "Unable to load opportunities.");
      } finally {
        setLoading(false);
      }
    }

    fetchOpportunities();
  }, []);

  const filteredOpportunities = useMemo(() => {
    const query = search.trim().toLowerCase();

    return opportunities.filter((item) => {
      const matchesType = filter === "All" || item.type === filter;

      const searchableText = [
        item.title,
        item.company,
        item.location,
        item.type
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return matchesType && (!query || searchableText.includes(query));
    });
  }, [opportunities, filter, search]);

  function scrollToSection(id) {
    setMenuOpen(false);
    document.getElementById(id)?.scrollIntoView({
      behavior: "smooth",
      block: "start"
    });
  }

  function handleChange(e) {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value
    }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setFormError("");
    setFormMessage("");

    try {
      setSubmitting(true);

      const savedOpportunity = await saveOpportunity(formData, editingId);

      if (editingId) {
        setOpportunities((previous) =>
          previous.map((item) =>
            item._id === editingId ? savedOpportunity : item
          )
        );
        setFormMessage("Opportunity updated successfully.");
      } else {
        setOpportunities((previous) => [savedOpportunity, ...previous]);
        setFormMessage("Opportunity added successfully.");
      }

      setFormData(initialForm);
      setEditingId(null);
    } catch (err) {
      setFormError(err.message || "Unable to save this opportunity.");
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
      deadline: opportunity.deadline
        ? new Date(opportunity.deadline).toISOString().slice(0, 10)
        : "",
      link: opportunity.link || ""
    });

    scrollToSection("manage-opportunities");
  }

  async function handleDelete(id) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this opportunity?"
    );

    if (!confirmed) return;

    try {
      await deleteOpportunity(id);
      setOpportunities((previous) =>
        previous.filter((item) => item._id !== id)
      );
    } catch (err) {
      setError(err.message || "Unable to delete this opportunity.");
    }
  }

  function handleSearchSubmit(e) {
    e.preventDefault();
    scrollToSection("jobs");
  }

  function selectOpportunityType(type) {
    setFilter(type);
    scrollToSection("jobs");
  }
  const companyCount = new Set(
    opportunities
      .map((item) => item.company?.trim().toLowerCase())
      .filter(Boolean)
  ).size;
  const featuredOpportunities = filteredOpportunities.slice(0, 3);
  const remainingOpportunities = filteredOpportunities.slice(3);

  return (
    <div className="site-shell">
      {/* NAVIGATION */}
      {/* NAVIGATION */}
      <header className="site-header">
        <nav className="navbar container">
          <a
            href="#home"
            className="brand"
            onClick={() => setMenuOpen(false)}
            aria-label="Campus Career Hub home"
          >
            <span className="brand-mark" aria-hidden="true">🎓</span>

            <span className="brand-name">
              Campus
              <strong>Career Hub</strong>
            </span>
          </a>

          <button
            className="menu-toggle"
            type="button"
            aria-label="Toggle navigation"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((previous) => !previous)}
          >
            <span />
            <span />
            <span />
          </button>

          <div className={`nav-links ${menuOpen ? "nav-open" : ""}`}>
            <a className="nav-active" href="#home" onClick={() => setMenuOpen(false)}>
              Home
            </a>

            <a href="#jobs" onClick={() => setMenuOpen(false)}>
              Jobs <span className="nav-arrow">⌄</span>
            </a>

            <a href="#recruiters" onClick={() => setMenuOpen(false)}>
              For Recruiters
            </a>

            <a href="#about" onClick={() => setMenuOpen(false)}>
              About
            </a>

            <a href="#contact" onClick={() => setMenuOpen(false)}>
              Contact
            </a>
          </div>

          <a className="button button-small nav-cta" href="#jobs">
            Explore Jobs <span aria-hidden="true">→</span>
          </a>
        </nav>
      </header>

      <main>
        {/* HERO */}
        {/* HERO */}
        <section className="hero-section" id="home">
          <div className="hero-image-layer" aria-hidden="true" />
          <div className="hero-overlay" aria-hidden="true" />

          <div className="hero-content container">

            <span className="eyebrow hero-eyebrow">
              <span className="eyebrow-dot" />
              YOUR CAREER. OUR MISSION.
            </span>

            <h1>
              Campus <span>Career</span> Hub
            </h1>

            <p className="hero-tagline">
              <span>Connect</span>
              <i />
              <span>Apply</span>
              <i />
              <span>Grow</span>
            </p>

            <p className="hero-description">
              Discover exciting job and internship opportunities
              from companies across India.
            </p>

            <form className="hero-search" onSubmit={handleSearchSubmit}>
              <span className="search-symbol" aria-hidden="true">⌕</span>

              <input
                type="search"
                placeholder="Search jobs (e.g. Frontend Developer, Data Science...)"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                aria-label="Search by job title, company or location"
              />

              <button className="button search-button" type="submit">
                Search Jobs <span aria-hidden="true">→</span>
              </button>
            </form>

            <div className="hero-stats">

              <div className="hero-stat">
                <span className="hero-stat-icon" aria-hidden="true">▣</span>
                <div>
                  <strong>{opportunities.length}+</strong>
                  <span>Job Opportunities</span>
                </div>
              </div>

              <div className="hero-stat">
                <span className="hero-stat-icon" aria-hidden="true">♟</span>
                <div>
                  <strong>{companyCount}+</strong>
                  <span>Listed Companies</span>
                </div>
              </div>

              <div className="hero-stat">
                <span className="hero-stat-icon" aria-hidden="true">↗</span>
                <div>
                  <strong>3</strong>
                  <span>Opportunity Types</span>
                </div>
              </div>

            </div>

          </div>

          <div className="hero-bottom-glow" aria-hidden="true" />
        </section>

        {/* HOW IT WORKS */}
        <section className="how-section section-padding" id="how-it-works">
          <div className="container">
            <div className="section-heading centered-heading">
              <span className="eyebrow">SIMPLE STEPS. CLEAR DIRECTION.</span>
              <h2>How it <span>works.</span></h2>
              <p>
                Finding your next opportunity doesn't have to be complicated.
                Start with three simple steps.
              </p>
            </div>

            <div className="how-grid">
              <article className="how-card">
                <span className="how-number">01</span>
                <span className="how-icon" aria-hidden="true">⌕</span>
                <h3>Discover</h3>
                <p>Search opportunities by role, company or location.</p>
              </article>

              <article className="how-card">
                <span className="how-number">02</span>
                <span className="how-icon" aria-hidden="true">▤</span>
                <h3>Review</h3>
                <p>Check the role, requirements and application details.</p>
              </article>

              <article className="how-card">
                <span className="how-number">03</span>
                <span className="how-icon" aria-hidden="true">↗</span>
                <h3>Apply</h3>
                <p>Continue to the application link and take your next step.</p>
              </article>
            </div>
          </div>
        </section>

        {/* CAREER PATHS */}
        <section className="career-paths section-padding">
          <div className="container">
            <div className="section-heading centered-heading">
              <span className="eyebrow">FIND YOUR DIRECTION</span>
              <h2>Opportunities for <span>every ambition.</span></h2>
              <p>
                Choose the type of opportunity you're looking for.
              </p>
            </div>

            <div className="path-grid">
              <button
                className="path-card"
                type="button"
                onClick={() => selectOpportunityType("Internship")}
              >
                <span className="path-number">01</span>
                <span className="path-icon" aria-hidden="true">↗</span>
                <h3>Internships</h3>
                <p>Build practical experience and learn by doing.</p>
                <span className="path-link">Explore internships →</span>
              </button>

              <button
                className="path-card"
                type="button"
                onClick={() => selectOpportunityType("Full-time")}
              >
                <span className="path-number">02</span>
                <span className="path-icon" aria-hidden="true">▣</span>
                <h3>Full-time Jobs</h3>
                <p>Discover roles that help you build your career.</p>
                <span className="path-link">Explore full-time jobs →</span>
              </button>

              <button
                className="path-card"
                type="button"
                onClick={() => selectOpportunityType("Part-time")}
              >
                <span className="path-number">03</span>
                <span className="path-icon" aria-hidden="true">◷</span>
                <h3>Part-time Roles</h3>
                <p>Find flexible opportunities alongside your studies.</p>
                <span className="path-link">Explore part-time roles →</span>
              </button>
            </div>
          </div>
        </section>

        {/* JOBS */}
        <section className="jobs-section section-padding" id="jobs">
          <div className="container">
            <div className="jobs-heading-row">
              <div className="section-heading">
                <span className="eyebrow">YOUR NEXT OPPORTUNITY</span>
                <h2>Explore <span>opportunities.</span></h2>
                <p>
                  Search available listings and review the details before applying.
                </p>
              </div>

              <span className="live-count">
                {opportunities.length} {opportunities.length === 1 ? "listing" : "listings"}
              </span>
            </div>

            <div className="jobs-toolbar">
              <div className="filter-tabs" aria-label="Filter opportunities">
                {opportunityTypes.map((type) => (
                  <button
                    key={type}
                    type="button"
                    className={filter === type ? "filter-tab active" : "filter-tab"}
                    onClick={() => setFilter(type)}
                  >
                    {type}
                  </button>
                ))}
              </div>

              <label className="jobs-search">
                <span aria-hidden="true">⌕</span>
                <input
                  type="search"
                  placeholder="Search jobs..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </label>
            </div>

            {loading && (
              <div className="status-message">
                <span className="loading-dot" />
                Loading opportunities...
              </div>
            )}

            {error && (
              <div className="status-message error-message">
                {error}
              </div>
            )}

            {!loading && !error && filteredOpportunities.length === 0 && (
              <div className="empty-state">
                <span className="empty-icon" aria-hidden="true">⌕</span>
                <h3>No matching opportunities found</h3>
                <p>Try a different keyword or choose another category.</p>
                <button
                  className="button button-outline"
                  type="button"
                  onClick={() => {
                    setSearch("");
                    setFilter("All");
                  }}
                >
                  Clear Search
                </button>
              </div>
            )}

            {!loading && !error && featuredOpportunities.length > 0 && (
              <div className="job-grid">
                {featuredOpportunities.map((item) => (
                  <article className="job-card" key={item._id}>
                    <div className="job-card-top">
                      <span className="job-type">{item.type}</span>
                      <span className="job-card-mark">
                        {item.company?.charAt(0)?.toUpperCase() || "C"}
                      </span>
                    </div>

                    <h3>{item.title}</h3>
                    <p className="job-company">{item.company}</p>

                    <div className="job-meta">
                      <span>⌖ {item.location || "Location not specified"}</span>
                      {item.deadline && (
                        <span>
                          ◷ Apply by: {new Date(item.deadline).toLocaleDateString("en-IN")}
                        </span>
                      )}
                    </div>

                    <div className="job-card-footer">
                      <span>Opportunity</span>
                      {item.link ? (
                        <a
                          className="job-apply-link"
                          href={item.link}
                          target="_blank"
                          rel="noreferrer"
                        >
                          View Details →
                        </a>
                      ) : (
                        <span className="unavailable">Link unavailable</span>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            )}

            {!loading && !error && remainingOpportunities.length > 0 && (
              <div className="jobs-view-all">
                <button
                  className="button button-outline"
                  type="button"
                  onClick={() => scrollToSection("all-opportunities")}
                >
                  View All {filteredOpportunities.length} Opportunities →
                </button>
              </div>
            )}
          </div>
        </section>

        {/* REMAINING LISTINGS */}
        {!loading && !error && remainingOpportunities.length > 0 && (
          <section className="all-opportunities-section" id="all-opportunities">
            <div className="container">
              <div className="section-heading">
                <span className="eyebrow">OPPORTUNITY DIRECTORY</span>
                <h2>More available <span>listings.</span></h2>
              </div>

              <div className="directory-grid">
                {remainingOpportunities.map((item) => (
                  <article className="directory-card" key={item._id}>
                    <div>
                      <span className="job-type">{item.type}</span>
                      <h3>{item.title}</h3>
                      <p>
                        {item.company} · {item.location || "Location not specified"}
                      </p>
                    </div>

                    {item.link ? (
                      <a href={item.link} target="_blank" rel="noreferrer">
                        View Details →
                      </a>
                    ) : (
                      <span className="unavailable">Link unavailable</span>
                    )}
                  </article>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* RECRUITERS */}
        <section className="recruiter-section section-padding" id="recruiters">
          <div className="container recruiter-layout">
            <div className="recruiter-visual">
              <div
                className="recruiter-photo"
                role="img"
                aria-label="Recruiters and team members discussing work in a modern office"
              />
              <div className="recruiter-photo-caption">
                <span className="caption-dot" />
                CONNECT WITH EMERGING TALENT
              </div>
            </div>

            <div className="recruiter-copy">
              <span className="eyebrow">FOR RECRUITERS</span>
              <h2>Find the people who can <span>move your team forward.</span></h2>
              <p>
                Share job and internship opportunities with students
                and early-career candidates. Make it easier for the
                right people to discover your openings.
              </p>

              <div className="recruiter-points">
                <div><span>01</span> Share job and internship openings</div>
                <div><span>02</span> Reach students and graduates</div>
                <div><span>03</span> Make career opportunities easier to discover</div>
              </div>

              <a className="button" href="#contact">
                Recruiter Enquiry <span>→</span>
              </a>
            </div>
          </div>
        </section>

        {/* ABOUT */}
        <section className="about-section section-padding" id="about">
          <div className="container about-layout">
            <div className="about-copy">
              <span className="eyebrow">ABOUT CAMPUS CAREER HUB</span>
              <h2>Bringing learning and <span>opportunity closer.</span></h2>
              <p>
                Campus Career Hub is designed to help students and
                early-career candidates discover jobs and internships
                in one place. We aim to make exploring opportunities
                simpler, clearer and more accessible.
              </p>
              <a className="text-link" href="#jobs">
                Explore opportunities <span>→</span>
              </a>
            </div>

            <div className="about-visual">
              <div
                className="about-photo"
                role="img"
                aria-label="Students collaborating on a project in a campus study space"
              />
              <div className="about-visual-note">
                <span>YOUR NEXT CHAPTER</span>
                <strong>Discover opportunities. Take your next step.</strong>
              </div>
            </div>
          </div>
        </section>

        {/* CONTACT */}
        <section className="contact-section section-padding" id="contact">
          <div className="container contact-panel">
            <div>
              <span className="eyebrow">READY FOR YOUR NEXT STEP?</span>
              <h2>Start exploring opportunities today.</h2>
              <p>
                Browse the available listings and find an opportunity
                that matches your interests.
              </p>
            </div>

            <a className="button" href="#jobs">
              Browse Opportunities <span>→</span>
            </a>
          </div>
        </section>

        {/* DEVELOPMENT MANAGEMENT */}
        <section className="management-section" id="manage-opportunities">
          <div className="container">
            <details className="management-details">
              <summary>
                Development management panel
                <span aria-hidden="true">+</span>
              </summary>

              <div className="management-content">
                <p className="management-note">
                  Temporary development panel. Recruiter accounts and
                  permissions will be implemented in a later stage.
                </p>

                <h3>{editingId ? "Update Opportunity" : "Add New Opportunity"}</h3>

                <form className="opportunity-form" onSubmit={handleSubmit}>
                  <input
                    name="title"
                    placeholder="Opportunity Title"
                    value={formData.title}
                    onChange={handleChange}
                    required
                  />

                  <input
                    name="company"
                    placeholder="Company Name"
                    value={formData.company}
                    onChange={handleChange}
                    required
                  />

                  <select
                    name="type"
                    value={formData.type}
                    onChange={handleChange}
                  >
                    <option value="Internship">Internship</option>
                    <option value="Full-time">Full-time</option>
                    <option value="Part-time">Part-time</option>
                  </select>

                  <input
                    name="location"
                    placeholder="Location"
                    value={formData.location}
                    onChange={handleChange}
                  />

                  <input
                    name="deadline"
                    type="date"
                    value={formData.deadline}
                    onChange={handleChange}
                  />

                  <input
                    name="link"
                    type="url"
                    placeholder="Application Link (https://...)"
                    value={formData.link}
                    onChange={handleChange}
                  />

                  <button className="button" type="submit" disabled={submitting}>
                    {submitting
                      ? "Please wait..."
                      : editingId
                        ? "Update Opportunity"
                        : "Add Opportunity"}
                  </button>

                  {editingId && (
                    <button
                      className="button button-outline"
                      type="button"
                      onClick={() => {
                        setEditingId(null);
                        setFormData(initialForm);
                        setFormError("");
                        setFormMessage("");
                      }}
                    >
                      Cancel Edit
                    </button>
                  )}
                </form>

                {formError && (
                  <p className="form-feedback error-message">{formError}</p>
                )}
                {formMessage && (
                  <p className="form-feedback success-message">{formMessage}</p>
                )}

                <h3 className="manage-list-heading">Manage Existing Listings</h3>

                {opportunities.length === 0 ? (
                  <p className="management-note">No opportunities available yet.</p>
                ) : (
                  opportunities.map((item) => (
                    <OpportunityCard
                      key={item._id}
                      opportunity={item}
                      onEdit={handleEdit}
                      onDelete={handleDelete}
                    />
                  ))
                )}
              </div>
            </details>
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="site-footer">
        <div className="container footer-main">
          <a href="#home" className="brand footer-brand">
            <span className="brand-mark">C</span>
            <span className="brand-name">
              Campus
              <strong>Career Hub</strong>
            </span>
          </a>

          <p>Connect. Apply. Grow.</p>

          <div className="footer-links">
            <a href="#jobs">Find Jobs</a>
            <a href="#recruiters">Recruiters</a>
            <a href="#about">About</a>
            <a href="#contact">Contact</a>
          </div>
        </div>

        <div className="container footer-bottom">
          <span>© {new Date().getFullYear()} Campus Career Hub</span>
          <a href="#manage-opportunities">Development panel</a>
        </div>
      </footer>
    </div>
  );
}

export default App;
