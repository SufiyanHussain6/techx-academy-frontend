import React from 'react';
import { Link } from 'react-router-dom';
import './Footer.css';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-glow" />
      <div className="container">
        <div className="footer-grid">
          <div className="footer-brand">
            <div className="footer-logo">
              <img src="/logo.png" alt="TECH X ACADEMY" className="footer-logo-img" onError={e => { e.target.style.display='none'; e.target.nextSibling.style.display='flex'; }} />
              <div className="footer-logo-fallback">
                <span className="logo-icon">TX</span>
                <span className="logo-text">TECH <span>X</span> ACADEMY</span>
              </div>
            </div>
            <p>Pakistan's premier technology education platform. Learn | Grow | Innovate</p>
            <div className="footer-social">
              {['L', 'T', 'Y', 'G'].map((s, i) => (
                <a key={i} href="#!" className="social-link">{s}</a>
              ))}
            </div>
          </div>

          <div className="footer-col">
            <h4>Platform</h4>
            <ul>
              <li><Link to="/">Home</Link></li>
              <li><Link to="/courses">Courses</Link></li>
              <li><Link to="/register">Register</Link></li>
              <li><Link to="/login">Login</Link></li>
            </ul>
          </div>

          <div className="footer-col">
            <h4>Programs</h4>
            <ul>
              <li><a href="/courses">CIT</a></li>
              <li><a href="/courses">Web Development</a></li>
              <li><a href="/courses">Python Development</a></li>
              <li><a href="/courses">Graphic Designing</a></li>
            </ul>
          </div>

          <div className="footer-col">
            <h4>Contact</h4>
            <ul>
              <li>📍 Karachi, Pakistan</li>
              <li>📧 techxacademypk@gmail.com</li>
              <li>📞 +92-327-2979729</li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <p>© {new Date().getFullYear()} TECH X ACADEMY. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
