import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, photoSrc } from '../api.js';

export default function Home({ site }) {
  const [ex, setEx] = useState([]);
  const [adv, setAdv] = useState([]);
  useEffect(() => {
    api('/exercises').then((a) => setEx(a.slice(0, 3))).catch(() => {});
    api('/advice').then((a) => setAdv(a.slice(0, 2))).catch(() => {});
  }, []);
  return (
    <main>
      <section className="hero">
        <div className="hero-text">
          <p className="kicker">{site.brand}</p>
          <h1>{site.tagline}</h1>
          <p>تمارين مرتبة، نصائح تغذية بسيطة، ومتابعة مباشرة مع {site.captain_name}. ابدأ من التمارين أو ابعت رسالتك.</p>
          <div className="hero-actions">
            <Link className="btn" to="/exercises">شوف التمارين</Link>
            <Link className="btn ghost" to="/contact">تواصل معانا</Link>
          </div>
        </div>
        <img className="hero-img" src={photoSrc('pexels-35986381.jpg')} alt="الكابتن بيتابع متدرب أثناء التمرين" />
      </section>

      <section className="section">
        <div className="section-head">
          <h2>من التمارين</h2>
          <Link to="/exercises">كل التمارين ←</Link>
        </div>
        <div className="cards">
          {ex.map((e) => (
            <article className="card" key={e.id}>
              <p className="tag">{e.muscle}</p>
              <h3>{e.name}</h3>
              <p className="muted">{e.sets_reps}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="section">
        <div className="section-head">
          <h2>آخر النصايح</h2>
          <Link to="/advice">كل النصايح ←</Link>
        </div>
        <div className="cards">
          {adv.map((a) => (
            <article className="card" key={a.id}>
              <p className="tag">{a.category}</p>
              <h3>{a.title}</h3>
              <p>{a.body}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="cta">
        <h2>جاهز تبدأ؟</h2>
        <p>ابعت رسالتك وهنرد عليك بأقرب وقت.</p>
        <Link className="btn" to="/contact">ابعت رسالة</Link>
      </section>
    </main>
  );
}
