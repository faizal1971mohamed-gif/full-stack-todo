import { useEffect, useState } from 'react';
import { api } from '../api.js';

const EMPTY = { title: '' };

export default function Tasks() {
  const [tasks, setTasks] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [status, setStatus] = useState('all');
  const [q, setQ] = useState('');
  const priority = '';
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState('');

  async function load() {
    try {
      const params = new URLSearchParams({ status, q });
      if (priority) params.set('priority', priority);
      setTasks(await api('/tasks?' + params));
    } catch (err) {
      setError(err.message);
    }
  }
  useEffect(() => { load(); }, [status, q, priority]);

  async function run(fn) {
    setError('');
    try {
      await fn();
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  const add = (e) => {
    e.preventDefault();
    run(async () => {
      const body = { ...form };
      await api('/tasks', { method: 'POST', body });
      setForm(EMPTY);
    });
  };
  const update = (task, changes) => run(() => api('/tasks/' + task._id, { method: 'PUT', body: changes }));
  const remove = (task) => window.confirm('Delete this task?') && run(() => api('/tasks/' + task._id, { method: 'DELETE' }));
  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  return (
    <div className="card">
      <h2>My Tasks</h2>
      {error && <p className="error">{error}</p>}
      <form onSubmit={add} className="row wrap">
        <input required placeholder="New task title" value={form.title} onChange={set('title')} />
        <button>Add</button>
      </form>

      <div className="row wrap">
        {['all', 'active', 'completed'].map((s) => (
          <button key={s} className={status === s ? 'active' : 'secondary'} onClick={() => setStatus(s)}>{s}</button>
        ))}
        <input placeholder="Search tasks..." value={q} onChange={(e) => setQ(e.target.value)} />
      </div>

      {tasks.length === 0 && <p className="muted">No tasks found.</p>}
      <ul>
        {tasks.map((t) => (
          <li key={t._id}>
            <input type="checkbox" checked={t.completed} onChange={() => update(t, { completed: !t.completed })} />
            <div className="grow">
              {editing && editing.id === t._id ? (
                <input
                  autoFocus
                  value={editing.title}
                  onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && editing.title.trim()) { update(t, { title: editing.title }); setEditing(null); }
                    if (e.key === 'Escape') setEditing(null);
                  }}
                />
              ) : (
                <span className={t.completed ? 'done' : ''}>{t.title}</span>
              )}
            </div>
            <button className="secondary" onClick={() => setEditing({ id: t._id, title: t.title })}>Edit</button>
            <button className="danger" onClick={() => remove(t)}>Delete</button>
          </li>
        ))}
      </ul>
    </div>
  );
}
