import React, { useMemo, useState } from 'react';
import { Activity, BarChart3, CalendarDays, ChevronDown, CircleHelp, Crosshair, Gauge, LayoutDashboard, Search, ShieldCheck, SlidersHorizontal, Sparkles, TrendingUp, Trophy, X } from 'lucide-react';

const fixtures = [
  { id: 1, league: 'Premier League', country: 'England', home: 'Arsenal', away: 'Chelsea', time: '17:30', status: 'Upcoming', formHome: 'WWDWW', formAway: 'WDWLW', h2h: '2 wins · 2 draws · 1 loss', goals: '1.9', conceded: '0.8' },
  { id: 2, league: 'La Liga', country: 'Spain', home: 'Real Madrid', away: 'Sevilla', time: '20:00', status: 'Upcoming', formHome: 'WWWWW', formAway: 'LDWDL', h2h: '4 wins · 1 draw · 0 losses', goals: '2.3', conceded: '0.7' },
  { id: 3, league: 'Serie A', country: 'Italy', home: 'Inter', away: 'Napoli', time: '19:45', status: 'Live', formHome: 'WWDWW', formAway: 'WDLWW', h2h: '2 wins · 1 draw · 2 losses', goals: '2.0', conceded: '0.9' },
  { id: 4, league: 'Bundesliga', country: 'Germany', home: 'Bayern Munich', away: 'Dortmund', time: '18:30', status: 'Upcoming', formHome: 'WWWDL', formAway: 'WWLWW', h2h: '3 wins · 1 draw · 1 loss', goals: '2.6', conceded: '1.1' },
  { id: 5, league: 'Ligue 1', country: 'France', home: 'PSG', away: 'Lyon', time: '21:00', status: 'Upcoming', formHome: 'WWWWW', formAway: 'WDLWD', h2h: '4 wins · 0 draws · 1 loss', goals: '2.4', conceded: '0.8' },
];

const leagues = ['All leagues', 'Premier League', 'La Liga', 'Serie A', 'Bundesliga', 'Ligue 1'];
const formColor = (v) => v === 'W' ? 'win' : v === 'D' ? 'draw' : 'loss';

function App() {
  const [tab, setTab] = useState('All');
  const [query, setQuery] = useState('');
  const [league, setLeague] = useState('All leagues');
  const [selected, setSelected] = useState(fixtures[0]);
  const [menuOpen, setMenuOpen] = useState(false);

  const visible = useMemo(() => fixtures.filter(f => {
    const matchesTab = tab === 'All' || (tab === 'Live' ? f.status === 'Live' : f.status === tab);
    const matchesLeague = league === 'All leagues' || f.league === league;
    const q = query.trim().toLowerCase();
    const matchesSearch = !q || [f.home, f.away, f.league, f.country].some(v => v.toLowerCase().includes(q));
    return matchesTab && matchesLeague && matchesSearch;
  }), [tab, league, query]);

  const analyse = (fixture) => { setSelected(fixture); setMenuOpen(false); };
  const navItems = [
    ['Overview', LayoutDashboard], ['Match Analysis', BarChart3], ['Predictions', Crosshair], ['Performance', TrendingUp]
  ];

  return <div className="app-shell">
    <aside className={menuOpen ? 'sidebar open' : 'sidebar'}>
      <div className="brand"><div className="brand-mark">EF</div><div><b>EF BET</b><span>INTELLIGENCE</span></div><button className="close-menu" onClick={() => setMenuOpen(false)}><X size={18}/></button></div>
      <div className="workspace-label">WORKSPACE</div>
      <nav>{navItems.map(([label, Icon]) => <button key={label} className={label === 'Match Analysis' ? 'nav-item active' : 'nav-item'} onClick={() => { if(label === 'Match Analysis') document.getElementById('analysis')?.scrollIntoView({behavior:'smooth'}); else document.getElementById('overview')?.scrollIntoView({behavior:'smooth'}); setMenuOpen(false); }}><Icon size={18}/><span>{label}</span></button>)}</nav>
      <div className="sidebar-bottom"><div className="status-card"><span className="status-dot"/> System status <b>Starter build</b><small>Live data connection pending</small></div><div className="help"><CircleHelp size={17}/> Help & documentation</div></div>
    </aside>

    <main className="main">
      <header className="topbar"><button className="mobile-menu" onClick={() => setMenuOpen(true)}>☰</button><div className="crumb">Workspace <span>/</span> <b>Match Analysis</b></div><div className="top-actions"><span className="today"><CalendarDays size={15}/> Match centre</span><div className="avatar">EF</div></div></header>

      <section className="welcome" id="overview"><div><div className="eyebrow"><span className="pulse"/> FOOTBALL INTELLIGENCE PLATFORM</div><h1>Make every match<br/><em>more predictable.</em></h1><p>Explore team form, compare performance and review data-led match insights.</p></div><div className="welcome-art"><div className="orbit orbit-one"/><div className="orbit orbit-two"/><div className="ball">⚽</div><div className="art-tag"><Sparkles size={14}/> DATA-LED INSIGHTS</div></div></section>

      <section className="stats-grid">
        <div className="stat-card"><div className="stat-icon"><CalendarDays size={18}/></div><span>Fixtures listed</span><strong>05</strong><small>Sample dashboard data</small></div>
        <div className="stat-card"><div className="stat-icon live-icon"><Activity size={18}/></div><span>Live matches</span><strong>01</strong><small>Demo status only</small></div>
        <div className="stat-card"><div className="stat-icon"><Gauge size={18}/></div><span>Analysis engine</span><strong className="pending">In setup</strong><small>Backend integration pending</small></div>
        <div className="stat-card"><div className="stat-icon"><ShieldCheck size={18}/></div><span>Data integrity</span><strong className="pending">Demo</strong><small>No verified live feed yet</small></div>
      </section>

      <section className="content-grid" id="analysis">
        <div className="panel fixtures-panel">
          <div className="panel-heading"><div><div className="eyebrow">MATCH CENTRE</div><h2>Fixtures & matches</h2></div><button className="filter-button"><SlidersHorizontal size={16}/> Filters</button></div>
          <div className="toolbar"><div className="search-box"><Search size={17}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search team or league..."/>{query && <button onClick={()=>setQuery('')}><X size={14}/></button>}</div><select value={league} onChange={e=>setLeague(e.target.value)}>{leagues.map(l=><option key={l}>{l}</option>)}</select></div>
          <div className="tabs">{['All','Live','Upcoming'].map(t=><button key={t} className={tab===t?'selected':''} onClick={()=>setTab(t)}>{t}{t==='Live' && <i/>}</button>)}</div>
          <div className="fixture-list">{visible.length ? visible.map(f=><button key={f.id} className={selected.id===f.id?'fixture selected-fixture':'fixture'} onClick={()=>analyse(f)}><div className="league-line"><span>{f.country} · {f.league}</span><span className={f.status==='Live'?'live-label':'time-label'}>{f.status==='Live'?'● LIVE':f.time}</span></div><div className="teams"><b>{f.home}</b><span>VS</span><b>{f.away}</b></div><div className="fixture-foot"><span>Form <strong className="mini-form">{f.formHome}</strong> <strong className="mini-form">{f.formAway}</strong></span><span className="view-link">View analysis →</span></div></button>) : <div className="empty">No matches found. Try another search or filter.</div>}</div>
          <div className="demo-note">Demo fixtures are placeholders, not today's verified schedule.</div>
        </div>

        <div className="panel analysis-panel">
          <div className="panel-heading"><div><div className="eyebrow">MATCH INTELLIGENCE</div><h2>Analysis workspace</h2></div><span className="demo-pill">PREVIEW</span></div>
          <div className="selected-match"><span>{selected.league} · {selected.time}</span><div><strong>{selected.home}</strong><small>VS</small><strong>{selected.away}</strong></div><p>Head-to-head: {selected.h2h}</p></div>
          <div className="section-title"><span>Recent form</span><small>Illustrative only</small></div>
          <div className="form-row"><b>{selected.home}</b><div className="form-chips">{selected.formHome.split('').map((v,i)=><i key={i} className={formColor(v)}>{v}</i>)}</div></div>
          <div className="form-row"><b>{selected.away}</b><div className="form-chips">{selected.formAway.split('').map((v,i)=><i key={i} className={formColor(v)}>{v}</i>)}</div></div>
          <div className="section-title"><span>Team performance</span><small>Sample averages</small></div>
          <div className="metric-row"><span>Goals scored / match</span><b>{selected.goals}</b></div><div className="metric-row"><span>Goals conceded / match</span><b>{selected.conceded}</b></div>
          <div className="prediction-preview"><div><Sparkles size={16}/><b>Prediction engine</b></div><p>Probabilities will appear when verified match data and the analysis backend are connected.</p><div className="prediction-tags"><span>1X2</span><span>Double chance</span><span>BTTS</span><span>Over / Under</span><span>Correct score</span></div></div>
        </div>
      </section>
      <footer><div className="brand-mini">EF <span>BET INTELLIGENCE</span></div><span>Independent statistical insights · Bet responsibly</span><span>v1.0.0 · Development preview</span></footer>
    </main>
  </div>;
}

export default App;