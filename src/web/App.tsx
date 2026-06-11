import {
  AlertTriangle, Bell, BookOpen, Check, ChevronRight, ClipboardList, Clock3, FileCheck2,
  History, LifeBuoy, Search, ShieldAlert, Users, X
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import type { IncidentTemplate, RunbookDocument, RunbookSummary } from "../domain/types";
import { api } from "./api";

const navItems = [
  { label: "Runbooks", icon: BookOpen, active: true },
  { label: "Incidents", icon: Bell },
  { label: "Escalations", icon: ShieldAlert },
  { label: "Ownership", icon: Users }
];

const titleCase = (value: string) => value.replaceAll("-", " ").replace(/\b\w/g, (letter) => letter.toUpperCase());

function AppNav() {
  return (
    <nav className="app-nav">
      <div className="brand"><LifeBuoy size={23} /><span>Support Workspace</span></div>
      <div className="nav-links">
        {navItems.map(({ label, icon: Icon, active }) => (
          <button className={active ? "active" : ""} key={label}><Icon size={18} />{label}</button>
        ))}
      </div>
      <div className="nav-note">
        <strong>Operational knowledge</strong>
        <span>Versioned Markdown, owned and continuously validated.</span>
      </div>
      <div className="profile"><span>AD</span><div><strong>Avery Davis</strong><small>Support Engineer</small></div></div>
    </nav>
  );
}

interface LibraryPanelProps {
  runbooks: RunbookSummary[];
  selectedSlug: string;
  query: string;
  category: string;
  status: string;
  onQuery: (value: string) => void;
  onCategory: (value: string) => void;
  onStatus: (value: string) => void;
  onSelect: (slug: string) => void;
}

function LibraryPanel(props: LibraryPanelProps) {
  const categories = useMemo(() => ["all", ...new Set(props.runbooks.map((item) => item.category))], [props.runbooks]);
  return (
    <aside className="library">
      <div className="library-title"><h1>Runbooks</h1><span>{props.runbooks.length} shown</span></div>
      <label className="search"><Search size={16} /><input aria-label="Search runbooks" value={props.query} onChange={(event) => props.onQuery(event.target.value)} placeholder="Search runbooks..." /></label>
      <div className="filters">
        <select aria-label="Category" value={props.category} onChange={(event) => props.onCategory(event.target.value)}>
          {categories.map((category) => <option value={category} key={category}>{category === "all" ? "All categories" : category}</option>)}
        </select>
        <select aria-label="Review status" value={props.status} onChange={(event) => props.onStatus(event.target.value)}>
          <option value="">All statuses</option>
          <option value="current">Current</option>
          <option value="stale">Stale</option>
        </select>
      </div>
      <div className="runbook-list">
        {props.runbooks.map((runbook) => (
          <button className={`runbook-row ${props.selectedSlug === runbook.slug ? "selected" : ""}`} key={runbook.slug} onClick={() => props.onSelect(runbook.slug)}>
            <span className={`document-icon ${runbook.stale ? "stale" : ""}`}>{runbook.stale ? <AlertTriangle size={19} /> : <FileCheck2 size={19} />}</span>
            <span className="row-copy">
              <strong>{runbook.title}</strong>
              <small>{runbook.category} · {runbook.tags[0]}</small>
              <small>Reviewed {runbook.lastReviewed}</small>
            </span>
            <em className={runbook.stale ? "stale" : "current"}>{runbook.stale ? "Stale" : "Current"}</em>
          </button>
        ))}
        {props.runbooks.length === 0 ? <p className="empty-list">No runbooks match these filters.</p> : null}
      </div>
    </aside>
  );
}

function DetailAside({ runbook, onIncident }: { runbook: RunbookDocument; onIncident: () => void }) {
  return (
    <aside className="detail-aside">
      <section>
        <div className="section-title"><History size={16} /><h3>Version history</h3></div>
        <ol className="versions">
          {runbook.versions.map((version) => (
            <li key={version.version}><strong>v{version.version}{version.version === runbook.version ? <em>Current</em> : null}</strong><span>{version.changedAt} · {version.changedBy}</span><p>{version.changeSummary}</p></li>
          ))}
        </ol>
      </section>
      <section>
        <div className="section-title"><FileCheck2 size={16} /><h3>Validation summary</h3></div>
        <div className="validation-total"><strong>{runbook.validationPassed}/{runbook.validationTotal}</strong><span>checks passed</span></div>
        <div className="progress"><span style={{ width: `${runbook.validationPassed / runbook.validationTotal * 100}%` }} /></div>
        <ul className="checks">{runbook.checks.map((check) => <li className={check.passed ? "pass" : "fail"} key={check.id}>{check.passed ? <Check size={13} /> : <AlertTriangle size={13} />}<span>{check.label}<small>{check.message}</small></span></li>)}</ul>
      </section>
      <section>
        <div className="section-title"><ShieldAlert size={16} /><h3>Escalation path</h3></div>
        <ol className="escalation">{runbook.escalation.map((level, index) => <li key={level}><span>{index + 1}</span><strong>{level}</strong></li>)}</ol>
      </section>
      <section className="incident-action">
        <div className="section-title"><ClipboardList size={16} /><h3>Incident template</h3></div>
        <p>Create a pre-filled incident from this runbook’s ownership and escalation context.</p>
        <button onClick={onIncident}>Use in incident</button>
      </section>
    </aside>
  );
}

function IncidentModal({ template, onClose }: { template: IncidentTemplate; onClose: () => void }) {
  return (
    <div className="modal-backdrop" role="presentation">
      <section className="incident-modal" role="dialog" aria-modal="true" aria-labelledby="incident-title">
        <div><div><p>Generated from {template.sourceRunbook}</p><h2 id="incident-title">{template.title}</h2></div><button aria-label="Close incident template" onClick={onClose}><X size={20} /></button></div>
        <pre>{template.markdown}</pre>
        <footer><span>Synthetic template · no external incident created</span><button onClick={onClose}>Done</button></footer>
      </section>
    </div>
  );
}

export function App() {
  const [runbooks, setRunbooks] = useState<RunbookSummary[]>([]);
  const [selectedSlug, setSelectedSlug] = useState("webhook-deliveries-delayed");
  const [selected, setSelected] = useState<RunbookDocument>();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [status, setStatus] = useState("");
  const [incident, setIncident] = useState<IncidentTemplate>();

  useEffect(() => {
    let active = true;
    void api.runbooks(query, category, status).then((items) => {
      if (!active) return;
      setRunbooks(items);
      if (items.length > 0 && !items.some((item) => item.slug === selectedSlug)) setSelectedSlug(items[0]!.slug);
    });
    return () => { active = false; };
  }, [query, category, status, selectedSlug]);

  useEffect(() => {
    let active = true;
    void api.runbook(selectedSlug).then((document) => { if (active) setSelected(document); });
    return () => { active = false; };
  }, [selectedSlug]);

  const createIncident = async () => setIncident(await api.createIncident(selectedSlug));

  return (
    <div className="shell">
      <AppNav />
      <LibraryPanel
        runbooks={runbooks}
        selectedSlug={selectedSlug}
        query={query}
        category={category}
        status={status}
        onQuery={setQuery}
        onCategory={setCategory}
        onStatus={setStatus}
        onSelect={setSelectedSlug}
      />
      {selected ? (
        <main className="workspace">
          <header className="document-header">
            <div className="breadcrumb">Runbooks <ChevronRight size={12} /> {selected.category} <ChevronRight size={12} /> {selected.tags[0]}</div>
            <div className="title-row"><div><h2>{selected.title}</h2><p>{selected.summary}</p></div><button onClick={() => void createIncident()}><ClipboardList size={16} /> Use in incident</button></div>
            <dl className="metadata">
              <div><dt>Owner</dt><dd><strong>{selected.owner.name}</strong><span>{selected.owner.team}</span></dd></div>
              <div><dt>Last reviewed</dt><dd><strong>{selected.lastReviewed}</strong><span>Review every {selected.reviewIntervalDays} days</span></dd></div>
              <div><dt>Status</dt><dd><strong className={selected.stale ? "warning" : "healthy"}>{selected.stale ? "Stale" : "Current"}</strong><span>v{selected.version}</span></dd></div>
              <div><dt>Stale after</dt><dd><strong>{selected.staleAt}</strong><span>{selected.stale ? "Review overdue" : "Scheduled review"}</span></dd></div>
              <div><dt>Severity</dt><dd><strong>{titleCase(selected.severity)}</strong><span>{selected.category}</span></dd></div>
            </dl>
          </header>
          <div className="document-layout">
            <article className="markdown" dangerouslySetInnerHTML={{ __html: selected.html }} />
            <DetailAside runbook={selected} onIncident={() => void createIncident()} />
          </div>
        </main>
      ) : <main className="workspace loading">Loading runbook library…</main>}
      <div className="statusbar"><Clock3 size={13} /> Validation clock: 11 June 2026 · local synthetic content only</div>
      {incident ? <IncidentModal template={incident} onClose={() => setIncident(undefined)} /> : null}
    </div>
  );
}
