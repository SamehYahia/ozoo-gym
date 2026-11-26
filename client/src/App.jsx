import { useEffect, useState } from 'react';
import { Routes, Route } from 'react-router-dom';
import { api } from './api.js';
import Layout from './components/Layout.jsx';
import Home from './pages/Home.jsx';
import Exercises from './pages/Exercises.jsx';
import Advice from './pages/Advice.jsx';
import Photos from './pages/Photos.jsx';
import About from './pages/About.jsx';
import Contact from './pages/Contact.jsx';
import Admin from './pages/Admin.jsx';

export default function App() {
  const [site, setSite] = useState(null);
  const [error, setError] = useState(false);
  useEffect(() => {
    api('/site').then(setSite).catch(() => setError(true));
  }, []);
  if (error) return <main className="state-page"><h1>السيرفر مش بيرد</h1><p>جرّب تعمل refresh بعد شوية.</p></main>;
  if (!site) return <main className="state-page"><p>بنحمّل…</p></main>;
  return (
    <Layout site={site}>
      <Routes>
        <Route path="/" element={<Home site={site} />} />
        <Route path="/exercises" element={<Exercises />} />
        <Route path="/advice" element={<Advice />} />
        <Route path="/photos" element={<Photos />} />
        <Route path="/about" element={<About site={site} />} />
        <Route path="/contact" element={<Contact site={site} />} />
        <Route path="/admin" element={<Admin />} />
        <Route path="*" element={<main className="state-page"><h1>الصفحة مش موجودة</h1></main>} />
      </Routes>
    </Layout>
  );
}
