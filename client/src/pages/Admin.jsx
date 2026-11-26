import { useState } from 'react';
import { api } from '../api.js';

export default function Admin() {
  const [token, setToken] = useState(() => sessionStorage.getItem('ozoo_admin') || '');
  const [password, setPassword] = useState('');
  const [messages, setMessages] = useState(null);
  const [error, setError] = useState('');

  const load = async (t) => {
    try {
      const list = await api('/admin/messages', { headers: { authorization: 'Bearer ' + t } });
      setMessages(list);
      setError('');
    } catch {
      sessionStorage.removeItem('ozoo_admin');
      setToken('');
      setMessages(null);
    }
  };
  if (token && messages === null && !error) load(token);

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const r = await fetch('/api/admin/login', {
        method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ password }),
      });
      if (r.status === 401) { setError('كلمة السر غلط'); return; }
      if (r.status === 429) { setError('محاولات كتير، جرّب بعد ربع ساعة.'); return; }
      if (!r.ok) { setError('حصل خطأ، جرّب تاني.'); return; }
      const { token: t } = await r.json();
      sessionStorage.setItem('ozoo_admin', t);
      setToken(t);
      await load(t);
    } catch {
      setError('السيرفر مش بيرد.');
    }
  };

  if (!token) {
    return (
      <main className="page narrow">
        <h1>دخول الكابتن</h1>
        <form className="form" onSubmit={submit}>
          <label htmlFor="password">كلمة السر</label>
          <input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          {error && <p role="alert" className="error">{error}</p>}
          <button className="btn">دخول</button>
        </form>
      </main>
    );
  }
  return (
    <main className="page">
      <div className="section-head">
        <h1>رسايل التواصل</h1>
        <button className="chip" onClick={() => { sessionStorage.removeItem('ozoo_admin'); setToken(''); setMessages(null); }}>خروج</button>
      </div>
      {messages && messages.length === 0 && <p className="muted">مفيش رسايل لسه.</p>}
      <div className="cards">
        {(messages ?? []).map((m) => (
          <article className="card" key={m.id}>
            <div className="row">
              <h3>{m.name}</h3>
              <p className="muted">{new Date(m.created_at).toLocaleString('ar-EG')}</p>
            </div>
            <p className="muted" dir="ltr">{m.contact}</p>
            <p>{m.body}</p>
          </article>
        ))}
      </div>
    </main>
  );
}
