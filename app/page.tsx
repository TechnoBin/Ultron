"use client";

import { useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";
import {
  Activity, ArrowUpRight, Check, ChevronRight, Clapperboard,
  Clock3, Command, FileVideo2, FolderOpen, Gauge, LayoutDashboard, Plus,
  Radio, Search, Settings2, ShieldCheck, Sparkles, WandSparkles, Workflow,
  X, Youtube, Zap
} from "lucide-react";

type Brief = {
  id: string;
  title: string;
  idea: string;
  duration: number;
  style: string;
  createdAt: string;
  stages: { id: string; label: string; status: string }[];
  script?: string;
};

type Section = "Overview" | "Workflows" | "Content library" | "Integrations" | "Settings";

const navItems: { label: Section; icon: typeof LayoutDashboard }[] = [
  { label: "Overview", icon: LayoutDashboard },
  { label: "Workflows", icon: Workflow },
  { label: "Content library", icon: FolderOpen },
  { label: "Integrations", icon: Radio },
  { label: "Settings", icon: Settings2 },
];

export default function Home() {
  const [section, setSection] = useState<Section>("Overview");
  const [briefs, setBriefs] = useState<Brief[]>([]);
  const [showCreate, setShowCreate] = useState(false);
  const [idea, setIdea] = useState("");
  const [duration, setDuration] = useState("25");
  const [style, setStyle] = useState("Animated");
  const [saving, setSaving] = useState(false);
  const [generatingId, setGeneratingId] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [health, setHealth] = useState<"checking" | "online" | "offline">("checking");
  const [query, setQuery] = useState("");

  useEffect(() => {
    try {
      const stored = localStorage.getItem("ultron.briefs.v1");
      if (stored) setBriefs(JSON.parse(stored) as Brief[]);
    } catch {
      localStorage.removeItem("ultron.briefs.v1");
    }
    fetch("/api/health").then((r) => r.ok ? setHealth("online") : setHealth("offline")).catch(() => setHealth("offline"));
  }, []);

  useEffect(() => {
    localStorage.setItem("ultron.briefs.v1", JSON.stringify(briefs));
  }, [briefs]);

  const filteredBriefs = useMemo(
    () => briefs.filter((b) => b.title.toLowerCase().includes(query.toLowerCase())),
    [briefs, query]
  );

  async function createBrief(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    setSaving(true);
    try {
      const response = await fetch("/api/brief", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idea, duration: Number(duration), style }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not create brief.");
      const next: Brief = {
        id: crypto.randomUUID(),
        title: data.brief.title,
        idea: data.brief.idea,
        duration: data.brief.targetDurationSeconds,
        style: data.brief.visualStyle,
        createdAt: new Date().toISOString(),
        stages: data.brief.stages,
      };
      setBriefs((current) => [next, ...current]);
      setIdea("");
      setShowCreate(false);
      setSection("Workflows");
      setMessage("Brief added to your workflow queue.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Something went wrong.");
    } finally {
      setSaving(false);
    }
  }

  async function generateScript(brief: Brief) {
    setGeneratingId(brief.id);
    setMessage("");
    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idea: brief.idea, duration: brief.duration, style: brief.style }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "AI generation failed.");
      setBriefs((current) => current.map((item) => item.id === brief.id ? { ...item, script: data.script } : item));
      setMessage("AI script and storyboard generated and saved on this device.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "AI generation failed.");
    } finally {
      setGeneratingId(null);
    }
  }

  const total = briefs.length;
  const latest = briefs.slice(0, 4);

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">U</div>
          <div className="brand-copy"><div className="brand-name">ULTRON</div><div className="brand-sub">CREATOR SYSTEMS</div></div>
        </div>
        <div className="nav-label">Workspace</div>
        <nav className="nav-list">
          {navItems.map(({ label, icon: Icon }) => (
            <button key={label} className={`nav-button ${section === label ? "active" : ""}`} onClick={() => setSection(label)}>
              <Icon size={17} strokeWidth={1.8} /><span>{label}</span>
              {label === "Workflows" && total > 0 && <small className="nav-count">{total}</small>}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="nav-label">System</div>
          <div className="plan-card">
            <strong><Zap size={13} style={{ display: "inline", verticalAlign: "middle", color: "#70e9dd" }} /> Zero-budget mode</strong>
            <p>Free-tier-first architecture. Paid providers stay disabled until you choose to enable them.</p>
            <div className="plan-line"><i /></div>
          </div>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <div className="breadcrumb">Workspace <ChevronRight size={12} style={{ display: "inline", verticalAlign: "middle" }} /> <b>{section}</b></div>
          <div className="top-actions">
            <div className="status-pill"><i className="dot" /> {health === "online" ? "SYSTEM ONLINE" : health === "checking" ? "CHECKING SYSTEM" : "API OFFLINE"}</div>
            <div className="avatar">BD</div>
          </div>
        </header>

        <div className="page-heading">
          <div>
            <div className="eyebrow">Your creative command center</div>
            <h1>{section === "Overview" ? "Good to see you, Creator." : section}</h1>
            <p>{section === "Overview" ? "Turn one idea into a repeatable Shorts production workflow." : section === "Workflows" ? "Track every brief from first idea to approval." : section === "Content library" ? "Your saved ideas and production briefs." : section === "Integrations" ? "Connect the services that power your pipeline." : "Configure your workspace and safety gates."}</p>
          </div>
          <button className="primary-btn" onClick={() => { setMessage(""); setShowCreate(true); }}><Plus size={15} /> New video brief</button>
        </div>

        {message && <div className="notice-bar" role="status">{message}</div>}

        {section === "Overview" && (
          <>
            <section className="metrics">
              <div className="metric"><div className="metric-top">Saved briefs <span className="metric-icon"><FileVideo2 size={15} /></span></div><div className="metric-value">{total.toString().padStart(2, "0")}</div><div className="metric-foot">Ideas in your workspace</div></div>
              <div className="metric"><div className="metric-top">Production stages <span className="metric-icon"><Workflow size={15} /></span></div><div className="metric-value">{total * 7}</div><div className="metric-foot">Planned across all briefs</div></div>
              <div className="metric"><div className="metric-top">Approval gates <span className="metric-icon"><ShieldCheck size={15} /></span></div><div className="metric-value">{total * 2}</div><div className="metric-foot">Human approval required</div></div>
              <div className="metric"><div className="metric-top">API status <span className="metric-icon"><Activity size={15} /></span></div><div className="metric-value" style={{ fontSize: 20 }}>{health === "online" ? "Online" : health === "checking" ? "..." : "Offline"}</div><div className="metric-foot">Application health check</div></div>
            </section>

            <div className="dashboard-grid">
              <section className="panel">
                <div className="panel-head"><div><h2>Recent workflows</h2><div className="panel-sub">Your latest production briefs</div></div><button className="text-link" onClick={() => setSection("Workflows")}>View all <ArrowUpRight size={12} style={{ display: "inline" }} /></button></div>
                {latest.length === 0 ? <div className="empty-state"><WandSparkles size={24} /><strong>Your production queue is empty</strong>Start with one idea. ULTRON will turn it into a structured production brief.<br /><br /><button className="secondary-btn" onClick={() => setShowCreate(true)}><Plus size={14} /> Create first brief</button></div> :
                  <div className="workflow-list">{latest.map((brief) => <div className="workflow-row" key={brief.id}><div className="workflow-icon"><Clapperboard size={16} /></div><div className="workflow-copy"><strong>{brief.title}</strong><small>{brief.duration}s · {brief.style} · {new Date(brief.createdAt).toLocaleDateString()}</small></div><span className="tag wait">Brief saved</span></div>)}</div>}
              </section>

              <div className="stack">
                <div className="quick-card"><h3><Sparkles size={15} style={{ display: "inline", color: "#78e9df" }} /> Start with a command</h3><p>Describe the Short you want to create. ULTRON will prepare a structured brief for the production pipeline.</p><button className="primary-btn" onClick={() => setShowCreate(true)}>Create a video brief <ChevronRight size={14} /></button></div>
                <section className="panel"><div className="panel-head"><div><h2>Integration readiness</h2><div className="panel-sub">Provider setup status</div></div><button className="text-link" onClick={() => setSection("Integrations")}>Manage</button></div>
                  <div className="integration-list">
                    <div className="integration"><div className="integration-logo">v</div><div className="integration-copy"><strong>vidIQ</strong><small>Research and channel insights</small></div><span className="integration-state">Connect app</span></div>
                    <div className="integration"><div className="integration-logo">f</div><div className="integration-copy"><strong>fal.ai</strong><small>Image and video generation</small></div><span className="integration-state">Setup needed</span></div>
                    <div className="integration"><div className="integration-logo"><Youtube size={15} /></div><div className="integration-copy"><strong>YouTube</strong><small>Final upload after approval</small></div><span className="integration-state">Setup needed</span></div>
                  </div>
                  <div className="note">No paid API calls are made by this starter version. Provider connections will be added through secure server-side adapters.</div>
                </section>
              </div>
            </div>
          </>
        )}

        {section === "Workflows" && (
          <section className="panel">
            <div className="panel-head"><div><h2>Production queue</h2><div className="panel-sub">{total} saved brief{total === 1 ? "" : "s"} · local browser storage</div></div><button className="secondary-btn" onClick={() => setShowCreate(true)}><Plus size={14} /> New brief</button></div>
            {briefs.length === 0 ? <div className="empty-state"><Workflow size={25} /><strong>No workflows yet</strong>Create your first brief to start the queue.</div> :
              <div className="content-list">{briefs.map((brief) => <article className="content-card" key={brief.id}><div className="content-thumb"><Clapperboard size={20} /></div><div className="content-info"><strong>{brief.title}</strong><small>{brief.duration}s · {brief.style} · {new Date(brief.createdAt).toLocaleString()}</small><small>{brief.stages.length} stages · {brief.script ? "AI script ready" : "Awaiting AI script"}</small>{brief.script && <details className="script-details"><summary>View generated script & storyboard</summary><pre>{brief.script}</pre></details>}<button className="secondary-btn ai-generate-btn" disabled={generatingId === brief.id} onClick={() => generateScript(brief)}><Sparkles size={13} /> {generatingId === brief.id ? "Generating..." : brief.script ? "Regenerate script" : "Generate with AI"}</button></div><span className={`tag ${brief.script ? "ready" : "wait"}`}>{brief.script ? "AI ready" : "Brief only"}</span></article>)}</div>}
            <div className="notice-bar">Current status: briefs are saved locally on this device. Background execution, cloud database persistence and media generation are not enabled yet.</div>
          </section>
        )}

        {section === "Content library" && (
          <section className="panel">
            <div className="panel-head"><div><h2>Content library</h2><div className="panel-sub">Saved production briefs on this device</div></div><div style={{ display: "flex", alignItems: "center", gap: 7, background: "#0b111b", border: "1px solid var(--line)", borderRadius: 9, padding: "8px 10px" }}><Search size={13} color="#8290a5" /><input aria-label="Search briefs" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search briefs" style={{ background: "transparent", border: 0, outline: 0, color: "#edf3fb", width: 125, fontSize: 11 }} /></div></div>
            {filteredBriefs.length === 0 ? <div className="empty-state"><FolderOpen size={25} /><strong>{briefs.length ? "No matching briefs" : "Nothing saved yet"}</strong>Your saved ideas will appear here.</div> :
              <div className="content-list">{filteredBriefs.map((brief) => <article className="content-card" key={brief.id}><div className="content-thumb"><FileVideo2 size={20} /></div><div className="content-info"><strong>{brief.title}</strong><small>{brief.duration}s · {brief.style} · {new Date(brief.createdAt).toLocaleDateString()}</small></div><span className="tag">Saved</span></article>)}</div>}
          </section>
        )}

        {section === "Integrations" && (
          <section className="panel">
            <div className="panel-head"><div><h2>Connected services</h2><div className="panel-sub">Integration checklist — no secrets are stored in the browser</div></div></div>
            <div className="content-list">
              {[
                ["vidIQ", "Topic research, keyword discovery and channel insights", "OAuth connection must be configured for this app."],
                ["fal.ai", "Visual assets, image generation and video models", "Server-side API key and budget controls required."],
                ["YouTube Data API", "Upload, thumbnails and scheduled publishing", "OAuth consent, upload scopes and explicit approval required."],
                ["Windsor.ai", "Cross-platform analytics and reporting", "Connector/API access must be wired to the backend."],
                ["Cloud storage", "Store generated video, audio and thumbnails", "Private bucket and retention policy required."],
              ].map(([name, desc, note]) => <div className="content-card" key={name}><div className="content-thumb"><Radio size={19} /></div><div className="content-info"><strong>{name}</strong><small>{desc}</small><small>{note}</small></div><span className="tag blocked">Not wired</span></div>)}
            </div>
            <div className="notice-bar">The connected vidIQ and Windsor accounts from your ChatGPT workspace do not automatically grant this website access. ULTRON needs its own approved OAuth/API setup.</div>
          </section>
        )}

        {section === "Settings" && (
          <section className="panel">
            <div className="panel-head"><div><h2>Workspace settings</h2><div className="panel-sub">Safety-first defaults for ULTRON</div></div></div>
            <div className="workflow-list">
              <div className="workflow-row"><div className="workflow-icon"><ShieldCheck size={16} /></div><div className="workflow-copy"><strong>Human approval before publishing</strong><small>Required. ULTRON must never auto-publish without your approval.</small></div><span className="tag ready"><Check size={10} style={{ display: "inline" }} /> Enforced by design</span></div>
              <div className="workflow-row"><div className="workflow-icon"><Gauge size={16} /></div><div className="workflow-copy"><strong>Budget preference</strong><small>₹0/month target. Paid services must remain opt-in.</small></div><span className="tag ready">Zero-cost first</span></div>
              <div className="workflow-row"><div className="workflow-icon"><Clock3 size={16} /></div><div className="workflow-copy"><strong>Shorts format</strong><small>Vertical 9:16 · 15–30 seconds by default.</small></div><span className="tag">Default</span></div>
              <div className="workflow-row"><div className="workflow-icon"><Command size={16} /></div><div className="workflow-copy"><strong>Control mode</strong><small>Mobile-first browser dashboard.</small></div><span className="tag ready">Android ready</span></div>
            </div>
          </section>
        )}

        <footer style={{ display: "flex", justifyContent: "space-between", gap: 10, padding: "22px 3px", color: "#65748a", fontSize: 10 }}>
          <span>ULTRON v0.1.0 · Creator Systems</span><span>Human approval stays in control.</span>
        </footer>
      </main>

      {showCreate && (
        <div className="modal-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) setShowCreate(false); }}>
          <form className="modal" onSubmit={createBrief}>
            <div style={{ display: "flex", justifyContent: "space-between", gap: 12, alignItems: "flex-start" }}><div><div className="eyebrow">New production brief</div><h2>What should ULTRON create?</h2><p>Start with an idea. This creates a structured planning brief — not a finished video.</p></div><button type="button" className="secondary-btn" aria-label="Close" onClick={() => setShowCreate(false)} style={{ padding: 8 }}><X size={15} /></button></div>
            <div className="field"><label htmlFor="idea">Video idea</label><input id="idea" required minLength={4} maxLength={500} autoFocus value={idea} onChange={(e) => setIdea(e.target.value)} placeholder="A tiny orange dinosaur gets ready for bedtime..." /></div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}><div className="field"><label htmlFor="duration">Target duration</label><select id="duration" value={duration} onChange={(e) => setDuration(e.target.value)}><option value="15">15 seconds</option><option value="20">20 seconds</option><option value="25">25 seconds</option><option value="30">30 seconds</option></select></div><div className="field"><label htmlFor="style">Visual style</label><select id="style" value={style} onChange={(e) => setStyle(e.target.value)}><option>Animated</option><option>3D cartoon</option><option>Storybook</option><option>Documentary</option><option>Motion graphics</option></select></div></div>
            {message && <div className="notice-bar">{message}</div>}
            <div className="modal-actions"><button type="button" className="secondary-btn" onClick={() => setShowCreate(false)}>Cancel</button><button type="submit" className="primary-btn" disabled={saving}>{saving ? "Creating..." : <><Sparkles size={14} /> Create brief</>}</button></div>
          </form>
        </div>
      )}
    </div>
  );
}
