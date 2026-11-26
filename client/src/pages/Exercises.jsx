import { useEffect, useMemo, useState } from 'react';
import { api, photoSrc } from '../api.js';

export default function Exercises() {
  const [all, setAll] = useState(null);
  const [muscle, setMuscle] = useState('الكل');
  const [error, setError] = useState(false);
  useEffect(() => { api('/exercises').then(setAll).catch(() => setError(true)); }, []);
  const muscles = useMemo(() => ['الكل', ...new Set((all ?? []).map((e) => e.muscle))], [all]);
  if (error) return <main className="state-page"><h1>مش قادرين نجيب التمارين</h1></main>;
  if (!all) return <main className="state-page"><p>بنحمّل…</p></main>;
  const list = muscle === 'الكل' ? all : all.filter((e) => e.muscle === muscle);
  return (
    <main className="page">
      <h1>التمارين</h1>
      <p className="muted">كل تمرين بشرحه ومجموعاته. لو فيه فيديو هتلاقي لينكه جوه الكارت.</p>
      <div className="chips">
        {muscles.map((m) => (
          <button key={m} className={m === muscle ? 'chip active' : 'chip'} onClick={() => setMuscle(m)}>{m}</button>
        ))}
      </div>
      <div className="cards">
        {list.map((e) => {
          const img = photoSrc(e.photo);
          const video = e.video_url || `https://www.youtube.com/results?search_query=${encodeURIComponent('تمرين ' + e.name)}`;
          return (
            <article className="card exercise" key={e.id}>
              {img ? <img src={img} alt={e.name} loading="lazy" /> : <div className="photo-fallback" aria-hidden="true">{e.muscle}</div>}
              <div className="card-body">
                <div className="row">
                  <p className="tag">{e.muscle}</p>
                  <p className="level">{e.level}</p>
                </div>
                <h3>{e.name}</h3>
                <p>{e.description}</p>
                <p className="muted">{e.sets_reps}</p>
                <a className="video-link" href={video} target="_blank" rel="noreferrer">شوف فيديو للتمرين ↗</a>
              </div>
            </article>
          );
        })}
      </div>
    </main>
  );
}
