import { useEffect, useState } from 'react';
import { api, photoSrc } from '../api.js';

export default function Advice() {
  const [all, setAll] = useState(null);
  const [error, setError] = useState(false);
  useEffect(() => { api('/advice').then(setAll).catch(() => setError(true)); }, []);
  if (error) return <main className="state-page"><h1>مش قادرين نجيب النصايح</h1></main>;
  if (!all) return <main className="state-page"><p>بنحمّل…</p></main>;
  return (
    <main className="page">
      <h1>نصايح وتغذية</h1>
      <p className="disclaimer">النصايح دي عامة ومش بديل عن استشارة طبية. لو عندك حالة صحية، اسأل دكتورك الأول.</p>
      <div className="cards">
        {all.map((a) => {
          const img = photoSrc(a.photo);
          return (
            <article className="card exercise" key={a.id}>
              {img && <img src={img} alt={a.title} loading="lazy" />}
              <div className="card-body">
                <p className="tag">{a.category}</p>
                <h3>{a.title}</h3>
                <p>{a.body}</p>
              </div>
            </article>
          );
        })}
      </div>
    </main>
  );
}
