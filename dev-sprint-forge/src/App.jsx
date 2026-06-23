import { useEffect, useMemo, useState } from 'react';

const STORAGE_KEY = 'dev-sprint-forge-v1';
const columns = ['Backlog', 'Ready', 'In Progress', 'Done'];
const seedStories = [
  { id: crypto.randomUUID(), title: 'Build portfolio contact API', owner: 'Alex', points: 5, priority: 'High', column: 'Backlog', blocker: false },
  { id: crypto.randomUUID(), title: 'Implement GitHub projects section', owner: 'Alex', points: 3, priority: 'Medium', column: 'Ready', blocker: false },
  { id: crypto.randomUUID(), title: 'Refactor dashboard state logic', owner: 'Team', points: 8, priority: 'High', column: 'In Progress', blocker: true },
  { id: crypto.randomUUID(), title: 'Write technical README', owner: 'Alex', points: 2, priority: 'Low', column: 'Done', blocker: false }
];
function priorityClass(priority) { return priority === 'High' ? 'bad' : priority === 'Medium' ? 'warn' : 'good'; }
function Burndown({ stories }) {
  const total = stories.reduce((sum, story) => sum + story.points, 0) || 1;
  const done = stories.filter(s => s.column === 'Done').reduce((sum, story) => sum + story.points, 0);
  const remaining = total - done;
  const ideal = [total, total * .8, total * .6, total * .4, total * .2, 0];
  const actual = [total, total * .92, total * .76, remaining + 4, remaining + 2, remaining];
  const max = total;
  const points = actual.map((value, index) => `${20 + index * 52},${150 - (value / max) * 120}`).join(' ');
  const idealPoints = ideal.map((value, index) => `${20 + index * 52},${150 - (value / max) * 120}`).join(' ');
  return <svg viewBox="0 0 310 170" role="img" aria-label="Sprint burndown"><polyline points={idealPoints} fill="none" stroke="rgba(148,163,184,.45)" strokeDasharray="4 6" strokeWidth="3"/><polyline points={points} fill="none" stroke="#38bdf8" strokeWidth="4"/><line x1="20" y1="150" x2="290" y2="150" stroke="rgba(148,163,184,.25)"/><text x="20" y="18" fill="#cbd5e1" fontSize="12">Remaining {remaining} pts</text></svg>;
}

function App() {
  const [stories, setStories] = useState(() => {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || seedStories; } catch { return seedStories; }
  });
  const [form, setForm] = useState({ title: '', owner: 'Alex', points: 3, priority: 'Medium' });
  const [dragId, setDragId] = useState(null);

  useEffect(() => localStorage.setItem(STORAGE_KEY, JSON.stringify(stories)), [stories]);

  const metrics = useMemo(() => {
    const total = stories.reduce((sum, story) => sum + story.points, 0);
    const done = stories.filter(s => s.column === 'Done').reduce((sum, story) => sum + story.points, 0);
    const blocked = stories.filter(s => s.blocker).length;
    const focus = stories.filter(s => s.column === 'In Progress').reduce((sum, story) => sum + story.points, 0);
    return { total, done, blocked, focus, completion: total ? Math.round(done / total * 100) : 0 };
  }, [stories]);

  function addStory(event) {
    event.preventDefault();
    setStories([{ ...form, id: crypto.randomUUID(), points: Number(form.points), column: 'Backlog', blocker: false }, ...stories]);
    setForm({ title: '', owner: 'Alex', points: 3, priority: 'Medium' });
  }
  function moveStory(column) {
    if (!dragId) return;
    setStories(stories.map(story => story.id === dragId ? { ...story, column } : story));
    setDragId(null);
  }
  function toggleBlocker(id) { setStories(stories.map(story => story.id === id ? { ...story, blocker: !story.blocker } : story)); }
  function deleteStory(id) { setStories(stories.filter(story => story.id !== id)); }

  return <main className="app-shell">
    <section className="hero">
      <div className="hero-card">
        <p className="eyebrow">React + JavaScript Agile Project</p>
        <h1>Dev Sprint Forge</h1>
        <p className="lead">A drag-and-drop sprint planning app with Kanban workflow, blocker tracking, story points, velocity metrics, and burndown visualization for Agile software teams.</p>
        <div className="hero-actions"><a className="btn" href="https://github.com/alexachira" target="_blank">GitHub Profile</a><button className="btn secondary" onClick={() => setStories(seedStories)}>Reset board</button></div>
      </div>
      <div className="panel"><div className="metric-grid"><div className="metric"><strong>{metrics.total}</strong><span>Total points</span></div><div className="metric"><strong>{metrics.done}</strong><span>Completed points</span></div><div className="metric"><strong>{metrics.completion}%</strong><span>Sprint complete</span></div><div className="metric"><strong>{metrics.blocked}</strong><span>Blockers</span></div></div></div>
    </section>

    <section className="grid-2">
      <div className="panel">
        <div className="panel-title"><h2>Create story</h2><span className="tag">Native drag/drop</span></div>
        <form onSubmit={addStory} className="form-row">
          <input required placeholder="Story title" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} />
          <input placeholder="Owner" value={form.owner} onChange={e => setForm({ ...form, owner: e.target.value })} />
          <select value={form.priority} onChange={e => setForm({ ...form, priority: e.target.value })}><option>High</option><option>Medium</option><option>Low</option></select>
          <input type="number" min="1" max="13" value={form.points} onChange={e => setForm({ ...form, points: e.target.value })} />
          <button className="btn">Add to backlog</button>
        </form>
      </div>
      <div className="panel"><div className="panel-title"><h2>Burndown</h2><span className="tag">SVG chart</span></div><Burndown stories={stories} /></div>
    </section>

    <section className="panel">
      <div className="panel-title"><h2>Kanban board</h2><span className="tag">Persisted in browser</span></div>
      <div className="kanban">
        {columns.map(column => <div className="column" key={column} onDragOver={event => event.preventDefault()} onDrop={() => moveStory(column)}>
          <h3>{column}<span className="points">{stories.filter(s => s.column === column).reduce((sum, s) => sum + s.points, 0)}</span></h3>
          {stories.filter(story => story.column === column).map(story => <article className="story" draggable onDragStart={() => setDragId(story.id)} key={story.id}>
            <div className="panel-title"><strong>{story.title}</strong><span className={`status ${priorityClass(story.priority)}`}>{story.priority}</span></div>
            <p className="muted">Owner: {story.owner} • {story.points} story points</p>
            {story.blocker && <p className="status bad">Blocked</p>}
            <div className="hero-actions"><button className="btn secondary" onClick={() => toggleBlocker(story.id)}>{story.blocker ? 'Unblock' : 'Block'}</button><button className="btn secondary" onClick={() => deleteStory(story.id)}>Delete</button></div>
          </article>)}
        </div>)}
      </div>
    </section>
    <p className="footer">Built to demonstrate advanced UI interactions, drag/drop, Agile logic, and project management workflows.</p>
  </main>;
}

export default App;
