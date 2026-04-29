import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import './Dashboard.css';

export default function Dashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return navigate('/login');
    if (user.role === 'admin') return navigate('/admin');
    api.get('/auth/me')
      .then(({ data }) => setUserData(data.user))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [user, navigate]);

  const handleLogout = () => { logout(); navigate('/'); };

  if (loading) return (
    <div className="page-loader">
      <span className="logo-text">TECH X ACADEMY</span>
      <div className="loader-bar"><div className="loader-bar-fill" /></div>
    </div>
  );

  const initials = userData?.name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || 'ST';
  const enrolled = userData?.enrolledCourses || [];

  return (
    <div className="dashboard-page">
      <div className="dashboard-sidebar">
        <div className="sidebar-logo">
          <Link to="/">
            <span className="logo-icon">TX</span>
            <span className="logo-text">TECH <span>X</span> ACADEMY</span>
          </Link>
        </div>
        <div className="sidebar-nav">
          <a href="#overview" className="sidebar-link active">
            <span>📊</span> Overview
          </a>
          <a href="#courses" className="sidebar-link">
            <span>📚</span> My Courses
          </a>
          <a href="#profile" className="sidebar-link">
            <span>👤</span> Profile
          </a>
          <Link to="/courses" className="sidebar-link">
            <span>🔍</span> Browse Courses
          </Link>
        </div>
        <button className="sidebar-logout" onClick={handleLogout}>
          <span>🚪</span> Logout
        </button>
      </div>

      <div className="dashboard-main">
        {/* Header */}
        <div className="dash-header">
          <div>
            <h1>Welcome back, <span className="gradient-text">{userData?.name?.split(' ')[0]}!</span></h1>
            <p>Continue your learning journey</p>
          </div>
          <div className="dash-avatar-wrap">
            <div className="dash-avatar">{initials}</div>
          </div>
        </div>

        {/* Stats */}
        <div className="dash-stats" id="overview">
          <div className="dash-stat-card card">
            <div className="stat-icon">📚</div>
            <div>
              <div className="stat-val">{enrolled.length}</div>
              <div className="stat-lbl">Courses Enrolled</div>
            </div>
          </div>
          <div className="dash-stat-card card">
            <div className="stat-icon">✅</div>
            <div>
              <div className="stat-val">{enrolled.filter(e => e.status === 'completed').length}</div>
              <div className="stat-lbl">Completed</div>
            </div>
          </div>
          <div className="dash-stat-card card">
            <div className="stat-icon">⚡</div>
            <div>
              <div className="stat-val">{enrolled.filter(e => e.status === 'active').length}</div>
              <div className="stat-lbl">Active</div>
            </div>
          </div>
          <div className="dash-stat-card card">
            <div className="stat-icon">🏆</div>
            <div>
              <div className="stat-val">{enrolled.filter(e => e.status === 'completed').length}</div>
              <div className="stat-lbl">Certificates</div>
            </div>
          </div>
        </div>

        {/* Enrolled Courses */}
        <section id="courses">
          <div className="section-title">
            <h2>My Enrolled Courses</h2>
            <Link to="/courses" className="btn-outline" style={{ padding: '8px 18px', fontSize: '13px' }}>
              + Enroll in More
            </Link>
          </div>

          {enrolled.length === 0 ? (
            <div className="empty-enrolled card">
              <div className="empty-icon">🎓</div>
              <h3>No courses yet</h3>
              <p>Explore our catalog and enroll in a course to begin your journey</p>
              <Link to="/courses" className="btn-primary" style={{ marginTop: '16px' }}>Browse Courses</Link>
            </div>
          ) : (
            <div className="enrolled-grid">
              {enrolled.map((enrollment, i) => {
                const course = enrollment.course;
                if (!course) return null;
                return (
                  <div key={i} className="enrolled-card card">
                    <div className="enrolled-icon">{course.icon || '📘'}</div>
                    <div className="enrolled-info">
                      <h3>{course.title}</h3>
                      <p>Duration: {course.duration}</p>
                      <div className="enrolled-meta">
                        <span className={`badge badge-${enrollment.status === 'active' ? 'primary' : enrollment.status === 'completed' ? 'success' : 'warning'}`}>
                          {enrollment.status}
                        </span>
                        <span className="enroll-date">
                          Enrolled: {new Date(enrollment.enrolledAt).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                    {enrollment.status === 'active' && (
                      <div className="progress-wrap">
                        <div className="progress-bar">
                          <div className="progress-fill" style={{ width: `${Math.floor(Math.random() * 60) + 20}%` }} />
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Profile */}
        <section id="profile">
          <h2 className="section-title-simple">Profile Information</h2>
          <div className="profile-card card">
            <div className="profile-avatar-large">{initials}</div>
            <div className="profile-details">
              <div className="profile-row">
                <div className="profile-field">
                  <span className="field-label">Full Name</span>
                  <span className="field-value">{userData?.name}</span>
                </div>
                <div className="profile-field">
                  <span className="field-label">Email Address</span>
                  <span className="field-value">{userData?.email}</span>
                </div>
                <div className="profile-field">
                  <span className="field-label">Phone Number</span>
                  <span className="field-value">{userData?.phone}</span>
                </div>
                <div className="profile-field">
                  <span className="field-label">Account Role</span>
                  <span className="field-value">
                    <span className="badge badge-primary">{userData?.role}</span>
                  </span>
                </div>
                <div className="profile-field">
                  <span className="field-label">Member Since</span>
                  <span className="field-value">
                    {new Date(userData?.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
