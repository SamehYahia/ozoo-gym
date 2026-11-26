import { useEffect, useState } from 'react';
import { api, photoSrc } from '../api.js';

export default function Photos() {
  const [all, setAll] = useState(null);
  const [error, setError] = useState(false);
  useEffect(() => { api('/photos').then(setAll).catch(() => setError(true)); }, []);
  if (error) return <main className="state-page"><h1>مش قادرين نجيب الصور</h1></main>;
  if (!all) return <main className="state-page"><p>بنحمّل…</p></main>;
  return (
    <main className="page">
      <h1>الصور</h1>
      <div className="gallery">
        {all.map((p) => (
          <figure key={p.id}>
            <img src={photoSrc(p.file)} alt={p.title} loading="lazy" />
            <figcaption>{p.title}</figcaption>
          </figure>
        ))}
      </div>
    </main>
  );
}
