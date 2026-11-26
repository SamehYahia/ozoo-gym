import { Link } from 'react-router-dom';
import { photoSrc } from '../api.js';

export default function About({ site }) {
  return (
    <main className="page about">
      <img className="about-img" src={photoSrc('pexels-6455848.jpg')} alt="تدريب على جهاز الجري" />
      <div>
        <h1>{site.captain_name}</h1>
        <p>{site.about}</p>
        <p>عايز تبدأ أو عندك سؤال؟ <Link to="/contact">ابعت رسالة</Link> وهنرد عليك.</p>
      </div>
    </main>
  );
}
