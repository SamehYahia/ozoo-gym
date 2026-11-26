import { useState } from 'react';
import { api } from '../api.js';

export default function Contact({ site }) {
  const [form, setForm] = useState({ name: '', contact: '', body: '' });
  const [state, setState] = useState({ kind: 'idle' });
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const submit = async (e) => {
    e.preventDefault();
    setState({ kind: 'sending' });
    try {
      await api('/messages', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(form),
      });
      setState({ kind: 'sent' });
    } catch (err) {
      setState({ kind: 'error', msg: err.status === 429 ? 'بعت رسايل كتير، جرّب بعد شوية.' : 'في حاجة غلط في البيانات، راجعها وجرّب تاني.' });
    }
  };
  if (state.kind === 'sent') {
    return (
      <main className="state-page">
        <h1>اتحفظت رسالتك</h1>
        <p>رسالتك اتسجلت في النظام، والكابتن يقدر يشوفها من صفحة الرسايل. ملحوظة: مفيش إشعار تلقائي لسه في النسخة دي.</p>
      </main>
    );
  }
  return (
    <main className="page narrow">
      <h1>تواصل معانا</h1>
      <p className="muted">سيب بياناتك ورسالتك وهنرجعلك. مفيش دفع ولا التزام.</p>
      {site.whatsapp && (
        <p><a className="btn ghost" href={`https://wa.me/${site.whatsapp}?text=${encodeURIComponent('أهلًا، عايز أستفسر عن التدريب')}`} target="_blank" rel="noreferrer">أو كلمنا واتساب مباشرة ↗</a></p>
      )}
      <form className="form" onSubmit={submit}>
        <label htmlFor="name">الاسم</label>
        <input id="name" value={form.name} onChange={set('name')} required minLength={2} maxLength={80} />
        <label htmlFor="contact">رقم موبايل أو واتساب</label>
        <input id="contact" value={form.contact} onChange={set('contact')} required minLength={5} maxLength={100} dir="ltr" />
        <label htmlFor="body">رسالتك</label>
        <textarea id="body" rows={5} value={form.body} onChange={set('body')} required minLength={10} maxLength={2000} />
        {state.kind === 'error' && <p role="alert" className="error">{state.msg}</p>}
        <button className="btn" disabled={state.kind === 'sending'}>{state.kind === 'sending' ? 'بنبعت…' : 'ابعت الرسالة'}</button>
      </form>
    </main>
  );
}
