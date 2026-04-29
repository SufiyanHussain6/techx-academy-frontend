import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../utils/api';
import './Home.css';

const STATS = [
  { value: '50+', label: 'Students Enrolled' },
  { value: '4', label: 'Tech Courses' },
  { value: '2', label: 'Industry Partners' },
];

export default function Home() {
  const [courses, setCourses] = useState([]);

  useEffect(() => {
    api.get('/courses').then(({ data }) => setCourses(data.courses?.slice(0, 4) || [])).catch(() => {});
  }, []);

  return (
    <div className="home">
      {/* HERO */}
      <section className="hero grid-bg">
        <div className="hero-particles">
          {[...Array(6)].map((_, i) => <div key={i} className={`particle p${i}`} />)}
        </div>
        <div className="container hero-content">
          <div className="hero-badge">
            <span className="badge badge-primary">🚀 Pakistan's #1 Tech Academy</span>
          </div>
          <h1 className="hero-title">
            Shape Your Future in
            <span className="gradient-text"> Technology</span>
          </h1>
          <p className="hero-desc">
            Join TECH X ACADEMY and master in-demand skills through industry-aligned programs.
            From web development to AI — your tech journey starts here.
          </p>
          <div className="hero-cta">
            <Link to="/register" className="btn-primary">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
              Register Now
            </Link>
            <Link to="/courses" className="btn-outline">Explore Courses</Link>
          </div>
          <div className="hero-stats">
            {STATS.map(s => (
              <div key={s.label} className="stat-item">
                <span className="stat-value">{s.value}</span>
                <span className="stat-label">{s.label}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="hero-visual">
          <div className="hero-card-float">
            <div className="float-card fc1">
              <span>✅</span>
              <span>New enrollment confirmed!</span>
            </div>
            <div className="float-card fc2">
              <span>🏆</span>
              <span>Certificate Earned</span>
            </div>
            <div className="hero-orb" />
          </div>
        </div>
      </section>

      {/* WHY CHOOSE US - Heading Only */}
      <section className="section why-section">
        <div className="container">
          <div className="section-header">
            <span className="badge badge-primary">Why Choose Us</span>
            <h2>Education Built for the <span className="gradient-text">Real World</span></h2>
          </div>
        </div>
      </section>

      {/* COURSES PREVIEW */}
      <section className="section courses-preview">
        <div className="container">
          <div className="section-header">
            <span className="badge badge-primary">Our Programs</span>
            <h2>Featured <span className="gradient-text">Courses</span></h2>
            <p>Hands-on programs taught by industry professionals</p>
          </div>
          <div className="courses-grid courses-grid-4">
            {courses.length > 0 ? courses.map(course => (
              <div key={course._id} className="course-card card">
                <div className="course-icon">{course.icon}</div>
                <div className="course-meta">
                  <span className="badge badge-primary">{course.level}</span>
                  <span className="course-duration">⏱ {course.duration}</span>
                </div>
                <h3>{course.title}</h3>
                <p>{course.description.slice(0, 100)}...</p>
                <div className="course-tags">
                  {course.tags?.slice(0, 3).map(t => <span key={t} className="tag">{t}</span>)}
                </div>
                <Link to="/register" className="btn-primary course-enroll-btn">Enroll Now</Link>
              </div>
            )) : (
              [1,2,3,4].map(i => (
                <div key={i} className="course-card card skeleton-card">
                  <div className="skeleton h-40" />
                  <div className="skeleton h-20 mt-16" />
                  <div className="skeleton h-16 mt-8 w-60" />
                </div>
              ))
            )}
          </div>
          <div className="view-all-wrap">
            <Link to="/courses" className="btn-outline">
              View All Courses
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
            </Link>
          </div>
        </div>
      </section>

      {/* CTA BANNER */}
      <section className="cta-section">
        <div className="container">
          <div className="cta-card">
            <div className="cta-bg-glow" />
            <h2>Ready to Start Your Tech Journey?</h2>
            <p>Join 50+ students who have already transformed their careers with TECH X ACADEMY</p>
            <div className="cta-buttons">
              <Link to="/register" className="btn-primary">Register for Free</Link>
              <Link to="/courses" className="btn-outline">Browse Courses</Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
