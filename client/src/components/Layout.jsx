import { useState } from 'react';
import { NavLink, Link } from 'react-router-dom';

const LINKS = [
  ['/', 'الرئيسية'],
  ['/exercises', 'التمارين'],
  ['/advice', 'نصائح وتغذية'],
  ['/photos', 'الصور'],
  ['/about', 'عن الكابتن'],
  ['/contact', 'تواصل'],
];

export default function Layout({ site, children }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <header className="nav">
        <Link to="/" className="brand">{site.brand}</Link>
        <button className="menu-btn" aria-label="القايمة" aria-expanded={open} onClick={() => setOpen(!open)}>☰</button>
        <nav className={open ? 'open' : ''} onClick={() => setOpen(false)}>
          {LINKS.map(([to, label]) => (
            <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => (isActive ? 'active' : '')}>{label}</NavLink>
          ))}
        </nav>
      </header>
      {children}
      <footer className="footer">
        <div className="footer-grid">
          <div>
            <p className="brand">{site.brand}</p>
            <p>{site.tagline}</p>
          </div>
          <div>
            <p className="footer-title">صفحات</p>
            {LINKS.map(([to, label]) => <Link key={to} to={to}>{label}</Link>)}
          </div>
          <div>
            <p className="footer-title">تواصل معانا</p>
            {site.whatsapp && <a href={`https://wa.me/${site.whatsapp}`} target="_blank" rel="noreferrer">واتساب</a>}
            {site.phone && <a href={`tel:${site.phone}`}>موبايل</a>}
            {site.email && <a href={`mailto:${site.email}`}>إيميل</a>}
            {site.instagram && <a href={`https://instagram.com/${site.instagram}`} target="_blank" rel="noreferrer">إنستجرام</a>}
            {!site.whatsapp && !site.phone && !site.email && !site.instagram && (
              <Link to="/contact">ابعتلنا رسالة من صفحة تواصل</Link>
            )}
            <Link to="/admin">دخول الكابتن</Link>
          </div>
        </div>
        <p className="copy">© {new Date().getFullYear()} {site.brand} — مشروع تعلّم، المحتوى بيتطور.</p>
      </footer>
    </>
  );
}
