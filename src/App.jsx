import React, { useEffect, useMemo, useState } from 'react';
import { Activity, BarChart3, CalendarDays, ChevronDown, CircleHelp, Crosshair, Gauge, LayoutDashboard, Search, ShieldCheck, SlidersHorizontal, Sparkles, TrendingUp, Trophy, X } from 'lucide-react';

const formColor = (v) => v === 'W' ? 'win' : v === 'D' ? 'draw' : 'loss';
const liveStatuses = ['1H', 'HT', '2H', 'ET', 'P', 'LIVE', 'BT'];

function App() {
  const [tab, setTab] = useState('All');
  const [query, setQuery] = useState('');
  const [league, setLeague] = useState('All leagues');
  const [fixtures, setFixtures] = useState([]);
  const [selected, setSelected] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState('');
  const [lastUpdated, setLastUpdated] = useState(null);

  useEffect(() => {
    let active = true;
    let requestInProgress = false;

    const loadFixtures = async () => {
      if (requestInProgress) return;
      requestInProgress = true;
      try {
        const response = await fetch('/api/fixtures');
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || 'Unable to load fixtures.');
        if (!active) return;

        const mapped = (data.fixtures || []).map(item => ({
          ...item,
          time: new Date(item.date).toLocaleTimeString('en-NG', {
            hour: '2-digit', minute: '2-digit', timeZone: 'Africa/Lagos'
          }),
          status: liveStatuses.includes(item.status) ? 'Live' : item.status === 'NS' ? 'Upcoming' : 'Finished'
        }));
        setFixtures(mapped);
        setSelected(current => current ? (mapped.find(item => item.id === current.id) || current) : (mapped[0] || null));
        setApiError('');
        setLastUpdated(new Date());
      } catch (error) {
        if (active) setApiError(error.message);
      } finally {
        requestInProgress = false;
        if (active) setLoading(false);
      }
    };

    loadFixtures();
    const refreshTimer = setInterval(loadFixtures, 60_000);
    return () => {
      active = false;
      clearInterval(refreshTimer);
    };
  }, []);

  const visible = useMemo(() => fixtures.filter(f => {
    const matchesTab = tab === 'All' || (tab === 'Live' ? f.status === 'Live' : f.status === tab);
    const matchesLeague = league === 'All leagues' || f.league === league;
    const q = query.trim().toLowerCase();
    const matchesSearch = !q || [f.home, f.away, f.league, f.country].some(v => v.toLowerCase().includes(q));
    return matchesTab && matchesLeague && matchesSearch;
  }), [fixtures, tab, league, query]);

  const analyse = (fixture) => { setSelected(fixture); setMenuOpen(false); };
  const liveCount = fixtures.filter(f => f.status === 'Live').length;
  const leagues = ['All leagues', ...Array.from(new Set(fixtures.map(f => f.league))).sort()];
  const navItems = [
    ['Overview', LayoutDashboard], ['Match Analysis', BarChart3], ['Predictions', Crosshair], ['Performance', TrendingUp]
  ];

  return <div className="app-shell">
    <aside className={menuOpen ? 'sidebar open' : 'sidebar'}>
      <div className="brand"><div className="brand-mark">EF</div><div><b>EF BET</b><span>INTELLIGENCE</span></div><button className="close-menu" onClick={() => setMenuOpen(false)}><X size={18}/></button></div>
      <div className="workspace-label">WORKSPACE</div>
      <nav>{navItems.map(([label, Icon]) => <button key={label} className={label === 'Match Analysis' ? 'nav-item active' : 'nav-item'} onClick={() => { if(label === 'Match Analysis') document.getElementById('analysis')?.scrollIntoView({behavior:'smooth'}); else document.getElementById('overview')?.scrollIntoView({behavior:'smooth'}); setMenuOpen(false); }}><Icon size={18}/><span>{label}</span></button>)}</nav>
      <div className="sidebar-bottom"><div className="status-card"><span className="status-dot"/> System status <b>{loading ? "Connecting…" : apiError ? "Needs attention" : "Fixtures connected"}</b><small>{apiError ? "Check API configuration" : "API-Football feed"}</small></div><div className="help"><CircleHelp size={17}/> Help & documentation</div></div>
    </aside>

    <main className="main">
      <header className="topbar"><button className="mobile-menu" onClick={() => setMenuOpen(true)}>☰</button><div className="crumb">Workspace <span>/</span> <b>Match Analysis</b></div><div className="top-actions"><span className="today"><CalendarDays size={15}/> Match centre</span><div className="avatar">EF</div></div></header>

      <section className="welcome" id="overview"><div><div className="eyebrow"><span className="pulse"/> FOOTBALL INTELLIGENCE PLATFORM</div><h1>Make every match<br/><em>more predictable.</em></h1><p>Explore team form, compare performance and review data-led match insights.</p></div><div className="welcome-art"><div className="orbit orbit-one"/><div className="orbit orbit-two"/><div className="ball">⚽</div><div className="art-tag"><Sparkles size={14}/> DATA-LED INSIGHTS</div></div></section>

      <section className="stats-grid">
        <div className="stat-card"><div className="stat-icon"><CalendarDays size={18}/></div><span>Fixtures listed</span><strong>{loading ? '…' : String(fixtures.length).padStart(2, '0')}</strong><small>Verified provider feed · today</small></div>
        <div className="stat-card"><div className="stat-icon live-icon"><Activity size={18}/></div><span>Live matches</span><strong>{loading ? '…' : String(liveCount).padStart(2, '0')}</strong><small>Current live status</small></div>
        <div className="stat-card"><div className="stat-icon"><Gauge size={18}/></div><span>Analysis engine</span><strong className="pending">Next stage</strong><small>Team statistics integration</small></div>
        <div className="stat-card"><div className="stat-icon"><ShieldCheck size={18}/></div><span>Data integrity</span><strong className="pending">{apiError ? 'Issue' : loading ? 'Loading' : 'Live feed'}</strong><small>{apiError ? 'Provider connection needs attention' : 'Fixtures from API-Football'}</small></div>
      </section>

      {apiError && <div className="panel" role="status" style={{ marginBottom: 18, padding: 14, borderColor: 'rgba(239, 160, 80, .45)' }}><strong>Live feed temporarily unavailable.</strong><span style={{ display: 'block', marginTop: 5 }}>{apiError} {fixtures.length ? 'Showing the last successfully loaded fixtures; automatic retry is active.' : 'The app will retry automatically.'}</span></div>}
      <section className="content-grid" id="analysis">
        <div className="panel fixtures-panel">
          <div className="panel-heading"><div><div className="eyebrow">MATCH CENTRE</div><h2>Fixtures & matches</h2></div><button className="filter-button"><SlidersHorizontal size={16}/> Filters</button></div>
          <div className="toolbar"><div className="search-box"><Search size={17}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search team or league..."/>{query && <button onClick={()=>setQuery('')}><X size={14}/></button>}</div><select value={league} onChange={e=>setLeague(e.target.value)}>{leagues.map(l=><option key={l}>{l}</option>)}</select></div>
          <div className="tabs">{['All','Live','Upcoming'].map(t=><button key={t} className={tab===t?'selected':''} onClick={()=>setTab(t)}>{t}{t==='Live' && <i/>}</button>)}</div>
          <div className="fixture-list">{visible.length ? visible.map(f=><button key={f.id} className={selected?.id===f.id?'fixture selected-fixture':'fixture'} onClick={()=>analyse(f)}><div className="league-line"><span>{f.country} · {f.league}</span><span className={f.status==='Live'?'live-label':'time-label'}>{f.status==='Live' ? '● LIVE' : f.status === 'Finished' ? 'FT' : f.time}</span></div><div className="teams"><b>{f.home}</b><span>{f.status === 'Finished' || f.status === 'Live' ? `${f.homeGoals ?? '-'} : ${f.awayGoals ?? '-'}` : 'VS'}</span><b>{f.away}</b></div><div className="fixture-foot"><span>{f.status === 'Upcoming' ? 'Kick-off' : 'Match status'} <strong className="mini-form">{f.status === 'Upcoming' ? f.time : f.status}</strong></span><span className="view-link">View details →</span></div></button>) : <div className="empty">{loading ? 'Loading verified fixtures…' : apiError ? apiError : 'No fixtures found for today. Try again later.'}</div>}</div>
          <div className="demo-note">Fixtures and scores are supplied by API-Football. {lastUpdated ? `Last updated ${lastUpdated.toLocaleTimeString('en-NG', { hour: '2-digit', minute: '2-digit', timeZone: 'Africa/Lagos' })} · refreshes every minute.` : 'Waiting for the first verified update.'} Team analysis is being connected separately.</div>
        </div>

        <div className="panel analysis-panel">
          <div className="panel-heading"><div><div className="eyebrow">MATCH INTELLIGENCE</div><h2>Analysis workspace</h2></div><span className="demo-pill">LIVE DATA</span></div>
          {selected ? <>
            <div className="selected-match"><span>{selected.league} · {selected.status === 'Upcoming' ? selected.time : selected.status}</span><div><strong>{selected.home}</strong><small>{selected.status === 'Upcoming' ? 'VS' : `${selected.homeGoals ?? '-'} : ${selected.awayGoals ?? '-'}`}</small><strong>{selected.away}</strong></div><p>Fixture ID: {selected.id} · {selected.country}</p></div>
            <div className="section-title"><span>Recent form</span><small>Awaiting team data</small></div>
            <div className="metric-row"><span>{selected.home}</span><b>Not loaded yet</b></div>
            <div className="metric-row"><span>{selected.away}</span><b>Not loaded yet</b></div>
            <div className="section-title"><span>Head-to-head & performance</span><small>Not yet connected</small></div>
            <div className="metric-row"><span>Head-to-head record</span><b>Unavailable</b></div>
            <div className="metric-row"><span>Goals scored / conceded</span><b>Unavailable</b></div>
          </> : <div className="empty">{loading ? 'Loading match data…' : 'Select a fixture to view its details.'}</div>}
          <div className="prediction-preview"><div><Sparkles size={16}/><b>Prediction engine</b></div><p>Probabilities will only be calculated after verified team statistics are connected. No sample predictions are shown.</p><div className="prediction-tags"><span>1X2</span><span>Double chance</span><span>BTTS</span><span>Over / Under</span><span>Correct score</span></div></div>
        </div>
      </section>
      <footer><div className="brand-mini">EF <span>BET INTELLIGENCE</span></div><span>Independent statistical insights · Bet responsibly</span><span>v1.0.0 · Development preview</span></footer>
    </main>
  </div>;
}

export default App;