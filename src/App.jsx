import { useEffect, useMemo, useState } from "react";
import { scoreOpportunity, summarizeOpportunities } from "./scoring.js";

const seedOpportunities = [
  {
    id: "security-fix",
    title: "Credential redaction security fix",
    source: "Verified bounty",
    payout: 100,
    competition: 12,
    testability: 5,
    deliveryHours: 8,
    paymentReady: true,
    sourceVerified: true,
    approvalRequired: true,
    note: "Patch and regression coverage are complete; claim requires action-time approval.",
  },
  {
    id: "prediction-flow",
    title: "Mobile fan prediction flow",
    source: "Client marketplace",
    payout: 1250,
    competition: 38,
    testability: 5,
    deliveryHours: 40,
    paymentReady: true,
    sourceVerified: true,
    approvalRequired: true,
    note: "Interactive proof is ready; profile publication is the remaining gate.",
  },
  {
    id: "agentic-ops",
    title: "Agentic operations contract",
    source: "Direct employer",
    payout: 600,
    competition: 42,
    testability: 4,
    deliveryHours: 30,
    paymentReady: true,
    sourceVerified: true,
    approvalRequired: true,
    note: "Worldwide entry-level contract with a timed, tool-enabled skills assessment.",
  },
  {
    id: "hardware-driver",
    title: "Specialized hardware driver bounty",
    source: "Public issue",
    payout: 300,
    competition: 18,
    testability: 0,
    deliveryHours: 35,
    paymentReady: true,
    sourceVerified: true,
    approvalRequired: false,
    note: "Target hardware is unavailable, so acceptance cannot be verified responsibly.",
  },
  {
    id: "stale-export",
    title: "CSV export microtask",
    source: "Open task feed",
    payout: 100,
    competition: 8,
    testability: 4,
    deliveryHours: 5,
    paymentReady: false,
    sourceVerified: true,
    approvalRequired: false,
    note: "No acceptance criteria, payment token, or settlement network are defined.",
  },
];

const statusCopy = {
  ready: { label: "Ready", description: "Evidence supports execution" },
  prepare: { label: "Prepare", description: "Viable, but needs one more proof point" },
  reject: { label: "Reject", description: "Fails a quality or payment gate" },
};

function Icon({ name, size = 20 }) {
  const paths = {
    target: (
      <>
        <circle cx="12" cy="12" r="8" />
        <circle cx="12" cy="12" r="3" />
        <path d="M12 2v3M22 12h-3M12 22v-3M2 12h3" />
      </>
    ),
    search: <path d="m21 21-4.35-4.35m2.35-5.15a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0Z" />,
    plus: <path d="M12 5v14M5 12h14" />,
    shield: <path d="M12 3 5 6v5c0 4.6 2.9 8.7 7 10 4.1-1.3 7-5.4 7-10V6l-7-3Zm-3 9 2 2 4-4" />,
    clock: <path d="M12 7v5l3 2m6-2a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />,
    dollar: <path d="M12 2v20m5-16H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />,
    filter: <path d="M4 6h16M7 12h10M10 18h4" />,
    arrow: <path d="m9 18 6-6-6-6" />,
    check: <path d="m5 12 4 4L19 6" />,
    alert: <path d="M12 9v4m0 4h.01M10.3 4.2 2.6 18a2 2 0 0 0 1.8 3h15.2a2 2 0 0 0 1.8-3L13.7 4.2a2 2 0 0 0-3.4 0Z" />,
  };
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {paths[name]}
    </svg>
  );
}

function MetricCard({ icon, label, value, detail, tone = "blue" }) {
  return (
    <article className={`metric-card tone-${tone}`}>
      <div className="metric-icon"><Icon name={icon} /></div>
      <div>
        <p>{label}</p>
        <strong>{value}</strong>
        <span>{detail}</span>
      </div>
    </article>
  );
}

function OpportunityRow({ opportunity, selected, onSelect }) {
  const evaluation = opportunity.evaluation;
  const status = statusCopy[evaluation.recommendation];

  return (
    <button
      className={`opportunity-row ${selected ? "is-selected" : ""}`}
      type="button"
      onClick={() => onSelect(opportunity.id)}
      aria-pressed={selected}
    >
      <span className="opportunity-main">
        <span className="opportunity-title">{opportunity.title}</span>
        <span className="opportunity-source">{opportunity.source}</span>
      </span>
      <span className="payout-cell">${opportunity.payout.toLocaleString()}</span>
      <span className="score-cell">
        <span className="score-track" aria-hidden="true">
          <span style={{ width: `${evaluation.score}%` }} />
        </span>
        <span>{evaluation.score}</span>
      </span>
      <span className={`status-badge status-${evaluation.recommendation}`}>
        {status.label}
      </span>
      <span className="row-arrow"><Icon name="arrow" size={18} /></span>
    </button>
  );
}

function DetailPanel({ opportunity }) {
  if (!opportunity) {
    return (
      <aside className="detail-panel empty-detail">
        <Icon name="target" size={28} />
        <h2>Select an opportunity</h2>
        <p>Open a row to inspect its score, blockers, and recommended next action.</p>
      </aside>
    );
  }

  const { evaluation } = opportunity;
  const status = statusCopy[evaluation.recommendation];
  const labels = {
    payment: "Payment",
    source: "Source",
    value: "Value",
    testability: "Testability",
    competition: "Competition",
    speed: "Speed",
  };

  return (
    <aside className="detail-panel" aria-live="polite">
      <div className="detail-heading">
        <span className={`status-badge status-${evaluation.recommendation}`}>
          {status.label}
        </span>
        <span className="detail-score">{evaluation.score}<small>/100</small></span>
      </div>
      <h2>{opportunity.title}</h2>
      <p className="detail-note">{opportunity.note}</p>

      <div className="breakdown" aria-label="Score breakdown">
        {Object.entries(evaluation.breakdown).map(([key, value]) => (
          <div className="breakdown-item" key={key}>
            <span>{labels[key]}</span>
            <div className="breakdown-track" aria-hidden="true">
              <span style={{ width: `${(value / (key === "value" ? 25 : key === "payment" || key === "testability" ? 20 : key === "source" ? 15 : 10)) * 100}%` }} />
            </div>
            <strong>{value}</strong>
          </div>
        ))}
      </div>

      <section className="next-action">
        <div><Icon name={evaluation.blockers.length ? "alert" : "check"} /></div>
        <div>
          <h3>{evaluation.blockers.length ? "Quality gate failed" : status.description}</h3>
          {evaluation.blockers.length ? (
            <ul>{evaluation.blockers.map((blocker) => <li key={blocker}>{blocker}</li>)}</ul>
          ) : (
            <p>{opportunity.approvalRequired ? "Request action-time approval, then execute the prepared step." : "Proceed with the documented execution plan."}</p>
          )}
        </div>
      </section>
    </aside>
  );
}

function AddOpportunity({ onAdd, onClose }) {
  const [form, setForm] = useState({
    title: "",
    source: "Direct lead",
    payout: 100,
    competition: 30,
    testability: 4,
    deliveryHours: 12,
    paymentReady: true,
    sourceVerified: true,
    approvalRequired: true,
    note: "",
  });

  const preview = scoreOpportunity(form);
  const update = (key, value) => setForm((current) => ({ ...current, [key]: value }));

  useEffect(() => {
    const closeOnEscape = (event) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", closeOnEscape);
    return () => document.removeEventListener("keydown", closeOnEscape);
  }, [onClose]);

  const submit = (event) => {
    event.preventDefault();
    onAdd({ ...form, id: `custom-${Date.now()}` });
  };

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className="modal-card" role="dialog" aria-modal="true" aria-labelledby="add-title" aria-describedby="add-description">
        <div className="modal-heading">
          <div>
            <span className="eyebrow">Live evaluation</span>
            <h2 id="add-title">Add an opportunity</h2>
          </div>
          <div className={`preview-score status-${preview.recommendation}`}>
            <strong>{preview.score}</strong><span>/100</span>
          </div>
        </div>
        <p className="modal-description" id="add-description">Enter only evidence you can verify. The recommendation updates as the inputs change.</p>
        <form onSubmit={submit}>
          <div className="form-grid">
            <label className="wide-field" htmlFor="title">Title
              <input id="title" autoFocus required value={form.title} onChange={(event) => update("title", event.target.value)} />
            </label>
            <label htmlFor="source">Source
              <input id="source" required value={form.source} onChange={(event) => update("source", event.target.value)} />
            </label>
            <label htmlFor="payout">Payout (USD)
              <input id="payout" type="number" min="0" required value={form.payout} onChange={(event) => update("payout", event.target.value)} />
            </label>
            <label htmlFor="competition">Competition ({form.competition}%)
              <input id="competition" type="range" min="0" max="100" value={form.competition} onChange={(event) => update("competition", event.target.value)} />
            </label>
            <label htmlFor="testability">Testability
              <select id="testability" value={form.testability} onChange={(event) => update("testability", event.target.value)}>
                <option value="0">0 — unavailable</option>
                <option value="1">1 — weak</option>
                <option value="2">2 — partial</option>
                <option value="3">3 — adequate</option>
                <option value="4">4 — strong</option>
                <option value="5">5 — complete</option>
              </select>
            </label>
            <label htmlFor="hours">Delivery hours
              <input id="hours" type="number" min="1" required value={form.deliveryHours} onChange={(event) => update("deliveryHours", event.target.value)} />
            </label>
            <label className="wide-field" htmlFor="note">Evidence note
              <textarea id="note" rows="3" value={form.note} onChange={(event) => update("note", event.target.value)} />
            </label>
          </div>
          <div className="check-grid">
            <label><input type="checkbox" checked={form.paymentReady} onChange={(event) => update("paymentReady", event.target.checked)} /> Payment ready</label>
            <label><input type="checkbox" checked={form.sourceVerified} onChange={(event) => update("sourceVerified", event.target.checked)} /> Source verified</label>
            <label><input type="checkbox" checked={form.approvalRequired} onChange={(event) => update("approvalRequired", event.target.checked)} /> Approval required</label>
          </div>
          <div className="modal-actions">
            <button className="button button-secondary" type="button" onClick={onClose}>Cancel</button>
            <button className="button button-primary" type="submit"><Icon name="plus" size={18} /> Add to triage</button>
          </div>
        </form>
      </section>
    </div>
  );
}

export default function App() {
  const [opportunities, setOpportunities] = useState(seedOpportunities);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");
  const [minimumPayout, setMinimumPayout] = useState(0);
  const [selectedId, setSelectedId] = useState("agentic-ops");
  const [showAdd, setShowAdd] = useState(false);

  const summary = useMemo(() => summarizeOpportunities(opportunities), [opportunities]);
  const visible = useMemo(() => summary.evaluated
    .filter((opportunity) => opportunity.title.toLowerCase().includes(query.toLowerCase()))
    .filter((opportunity) => status === "all" || opportunity.evaluation.recommendation === status)
    .filter((opportunity) => opportunity.payout >= minimumPayout)
    .sort((a, b) => b.evaluation.score - a.evaluation.score), [summary.evaluated, query, status, minimumPayout]);
  const selected = visible.find((opportunity) => opportunity.id === selectedId) ?? visible[0] ?? null;

  const addOpportunity = (opportunity) => {
    setOpportunities((current) => [...current, opportunity]);
    setSelectedId(opportunity.id);
    setShowAdd(false);
  };

  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand" href="#main" aria-label="Opportunity Triage home">
          <span className="brand-mark"><Icon name="target" /></span>
          <span>Opportunity <strong>Triage</strong></span>
        </a>
        <div className="topbar-status"><span /> Evidence model active</div>
      </header>

      <main id="main">
        <section className="hero">
          <div>
            <span className="eyebrow">Decision support · v1.0</span>
            <h1>Choose paid work with evidence, not optimism.</h1>
            <p>Rank opportunities by payment readiness, source quality, testability, competition, value, and delivery speed. Weak tasks fail visibly before they consume time.</p>
          </div>
          <button className="button button-primary" type="button" onClick={() => setShowAdd(true)}>
            <Icon name="plus" size={18} /> Add opportunity
          </button>
        </section>

        <section className="metric-grid" aria-label="Portfolio metrics">
          <MetricCard icon="dollar" label="Qualified value" value={`$${summary.qualifiedValue.toLocaleString()}`} detail="Payment and quality gates passed" />
          <MetricCard icon="target" label="Ready now" value={summary.readyCount} detail="High-confidence execution paths" tone="green" />
          <MetricCard icon="shield" label="Average score" value={`${summary.averageScore}/100`} detail="Across all reviewed work" tone="violet" />
          <MetricCard icon="alert" label="Rejected exposure" value={`$${summary.rejectedValue.toLocaleString()}`} detail="Protected from low-confidence work" tone="amber" />
        </section>

        <section className="workspace">
          <div className="list-panel">
            <div className="panel-heading">
              <div>
                <span className="eyebrow">Active review set</span>
                <h2>Opportunity queue</h2>
              </div>
              <span className="count-pill">{visible.length} visible</span>
            </div>

            <div className="filters">
              <label className="search-field" htmlFor="search">
                <Icon name="search" size={18} />
                <span className="sr-only">Search opportunities</span>
                <input id="search" type="search" placeholder="Search opportunities" value={query} onChange={(event) => setQuery(event.target.value)} />
              </label>
              <label className="minimum-field" htmlFor="minimum">
                <Icon name="filter" size={17} /> Min ${minimumPayout}
                <input id="minimum" type="range" min="0" max="1000" step="50" value={minimumPayout} onChange={(event) => setMinimumPayout(Number(event.target.value))} />
              </label>
            </div>

            <div className="status-tabs" role="group" aria-label="Filter by recommendation">
              {["all", "ready", "prepare", "reject"].map((item) => (
                <button className={status === item ? "active" : ""} type="button" key={item} onClick={() => setStatus(item)}>
                  {item === "all" ? "All" : statusCopy[item].label}
                </button>
              ))}
            </div>

            <div className="list-header" aria-hidden="true">
              <span>Opportunity</span><span>Payout</span><span>Score</span><span>Status</span><span />
            </div>
            <div className="opportunity-list">
              {visible.length ? visible.map((opportunity) => (
                <OpportunityRow key={opportunity.id} opportunity={opportunity} selected={opportunity.id === selectedId} onSelect={setSelectedId} />
              )) : (
                <div className="empty-list"><Icon name="search" /><strong>No matches</strong><span>Adjust the search, status, or payout floor.</span></div>
              )}
            </div>
          </div>
          <DetailPanel opportunity={selected} />
        </section>

        <footer>
          <p>Transparent scoring · No hidden model calls · Local browser state only</p>
          <p>Built as a self-initiated operational proof.</p>
        </footer>
      </main>
      {showAdd && <AddOpportunity onAdd={addOpportunity} onClose={() => setShowAdd(false)} />}
    </div>
  );
}
