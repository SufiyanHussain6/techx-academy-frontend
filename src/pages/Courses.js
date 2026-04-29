import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';
import './Courses.css';

export default function Courses() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('All');
  const [enrolling, setEnrolling] = useState(null);
  const [message, setMessage] = useState(null);
  const { user } = useAuth();
  const navigate = useNavigate();

  const categories = ['All', 'Web Development', 'AI & ML', 'Cloud & DevOps', 'Security', 'Mobile', 'Data Science'];

  useEffect(() => {
    api.get('/courses')
      .then(({ data }) => setCourses(data.courses || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const filtered = filter === 'All' ? courses : courses.filter(c => c.category === filter);

  const handleEnroll = async (courseId) => {
    if (!user) return navigate('/register', { state: { courseId } });
    setEnrolling(courseId);
    try {
      await api.post(`/courses/${courseId}/enroll`);
      setMessage({ type: 'success', text: '🎉 Successfully enrolled!' });
    } catch (err) {
      const msg = err.response?.data?.message || 'Enrollment failed';
      setMessage({ type: 'error', text: msg });
    } finally {
      setEnrolling(null);
      setTimeout(() => setMessage(null), 3000);
    }
  };

  return (
    <div className="courses-page">
      <div className="courses-hero grid-bg">
        <div className="container">
          <span className="badge badge-primary">All Programs</span>
          <h1>Our <span className="gradient-text">Courses</span></h1>
          <p>Choose from our industry-leading programs designed to launch your tech career</p>
        </div>
      </div>

      <div className="container courses-container">
        {message && (
          <div className={`alert alert-${message.type}`} style={{ marginBottom: '24px' }}>
            {message.type === 'success' ? '✅' : '❌'} {message.text}
          </div>
        )}

        <div className="filter-tabs">
          {categories.map(cat => (
            <button
              key={cat}
              className={`filter-tab ${filter === cat ? 'active' : ''}`}
              onClick={() => setFilter(cat)}
            >
              {cat}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="courses-grid-full">
            {[1,2,3,4,5,6].map(i => (
              <div key={i} className="course-card-full card">
                <div style={{ height: '200px', background: 'var(--bg-elevated)', borderRadius: '8px', animation: 'shimmer 1.5s infinite' }} />
              </div>
            ))}
          </div>
        ) : (
          <div className="courses-grid-full">
            {filtered.map((course, i) => (
              <div key={course._id} className="course-card-full card" style={{ animationDelay: `${i * 0.08}s` }}>
                <div className="course-card-top">
                  <div className="course-big-icon">{course.icon}</div>
                  <div className="course-card-meta">
                    <span className="badge badge-primary">{course.level}</span>
                    <span className="badge" style={{ background: 'var(--bg-elevated)', color: 'var(--text-muted)', border: '1px solid var(--border)' }}>
                      {course.category}
                    </span>
                  </div>
                </div>
                <div className="course-card-body">
                  <h3>{course.title}</h3>
                  <p>{course.description}</p>
                  <div className="course-details-row">
                    <div className="detail-item">
                      <span className="detail-icon">⏱</span>
                      <span>{course.duration}</span>
                    </div>
                    <div className="detail-item">
                      <span className="detail-icon">👥</span>
                      <span>{course.enrolledCount || 0} students</span>
                    </div>
                    <div className="detail-item">
                      <span className="detail-icon">💰</span>
                      <span>{course.price === 0 ? 'Free' : `PKR ${course.price}`}</span>
                    </div>
                  </div>
                  <div className="course-tags-row">
                    {course.tags?.map(t => <span key={t} className="tag">{t}</span>)}
                  </div>
                </div>
                <div className="course-card-footer">
                  <button
                    className="btn-primary enroll-btn"
                    onClick={() => handleEnroll(course._id)}
                    disabled={enrolling === course._id}
                  >
                    {enrolling === course._id ? (
                      <><span className="spinner" /> Enrolling...</>
                    ) : 'Enroll Now →'}
                  </button>
                  {!user && (
                    <Link to="/register" className="btn-outline" style={{ flex: 1, justifyContent: 'center' }}>
                      Register to Enroll
                    </Link>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {!loading && filtered.length === 0 && (
          <div className="empty-state">
            <div className="empty-icon">📭</div>
            <h3>No courses found</h3>
            <p>Try a different filter</p>
          </div>
        )}
      </div>
    </div>
  );
}
