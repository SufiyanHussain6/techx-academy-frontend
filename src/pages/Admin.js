import React, { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import './Admin.css';

const EMPTY_COURSE = { title: '', description: '', duration: '', category: 'Web Development', level: 'Beginner', icon: '💻', tags: '' };
const CATEGORIES = ['Web Development', 'AI & ML', 'Cloud & DevOps', 'Security', 'Mobile', 'Data Science'];
const ICONS = ['💻', '🤖', '☁️', '🔐', '📱', '📊', '🌐', '⚙️', '🔬', '🎯'];

export default function Admin() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState('overview');
  const [students, setStudents] = useState([]);
  const [courses, setCourses] = useState([]);
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);
  const [courseForm, setCourseForm] = useState(EMPTY_COURSE);
  const [editingCourse, setEditingCourse] = useState(null);
  const [showCourseModal, setShowCourseModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  const showMsg = (type, text) => {
    setMessage({ type, text });
    setTimeout(() => setMessage(null), 3500);
  };

  const fetchData = useCallback(async () => {
    try {
      const [statsRes, studentsRes, coursesRes] = await Promise.all([
        api.get('/admin/stats'),
        api.get('/admin/students'),
        api.get('/courses'),
      ]);
      setStats(statsRes.data.stats);
      setStudents(studentsRes.data.students);
      setCourses(coursesRes.data.courses);
    } catch (err) {
      showMsg('error', 'Failed to load data');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!user) return navigate('/login');
    if (user.role !== 'admin') return navigate('/dashboard');
    fetchData();
  }, [user, navigate, fetchData]);

  const handleLogout = () => { logout(); navigate('/'); };

  const openNewCourse = () => {
    setEditingCourse(null);
    setCourseForm(EMPTY_COURSE);
    setShowCourseModal(true);
  };

  const openEditCourse = (course) => {
    setEditingCourse(course._id);
    setCourseForm({ ...course, tags: course.tags?.join(', ') || '' });
    setShowCourseModal(true);
  };

  const saveCourse = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { ...courseForm, tags: courseForm.tags.split(',').map(t => t.trim()).filter(Boolean) };
      if (editingCourse) {
        await api.put(`/courses/${editingCourse}`, payload);
        showMsg('success', 'Course updated successfully!');
      } else {
        await api.post('/courses', payload);
        showMsg('success', 'Course created successfully!');
      }
      setShowCourseModal(false);
      fetchData();
    } catch (err) {
      showMsg('error', err.response?.data?.message || 'Failed to save course');
    } finally {
      setSaving(false);
    }
  };

  const deleteCourse = async (id) => {
    if (!window.confirm('Delete this course? This action cannot be undone.')) return;
    try {
      await api.delete(`/courses/${id}`);
      showMsg('success', 'Course deleted');
      fetchData();
    } catch {
      showMsg('error', 'Failed to delete course');
    }
  };

  const deleteStudent = async (id) => {
    if (!window.confirm('Remove this student? This cannot be undone.')) return;
    try {
      await api.delete(`/admin/students/${id}`);
      showMsg('success', 'Student removed');
      fetchData();
    } catch {
      showMsg('error', 'Failed to delete student');
    }
  };

  const filteredStudents = students.filter(s =>
    s.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) return (
    <div className="page-loader">
      <span className="logo-text">TECH X ACADEMY</span>
      <div className="loader-bar"><div className="loader-bar-fill" /></div>
    </div>
  );

  const TABS = [
    { id: 'overview', label: 'Overview', icon: '📊' },
    { id: 'students', label: 'Students', icon: '👥' },
    { id: 'courses', label: 'Courses', icon: '📚' },
  ];

  return (
    <div className="admin-page">
      {/* Sidebar */}
      <div className="dashboard-sidebar">
        <div className="sidebar-logo">
          <Link to="/">
            <span className="logo-icon">TX</span>
            <span className="logo-text">TECH <span>X</span> ACADEMY</span>
          </Link>
        </div>
        <div className="admin-badge-wrap">
          <span className="badge" style={{ background: 'rgba(255,107,53,0.1)', color: 'var(--accent)', border: '1px solid rgba(255,107,53,0.2)', fontSize: '11px' }}>
            🛡 Admin Panel
          </span>
        </div>
        <div className="sidebar-nav">
          {TABS.map(t => (
            <button
              key={t.id}
              className={`sidebar-link ${tab === t.id ? 'active' : ''}`}
              onClick={() => setTab(t.id)}
            >
              <span>{t.icon}</span> {t.label}
            </button>
          ))}
          <Link to="/courses" className="sidebar-link">
            <span>🌐</span> View Site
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
            <h1>Admin <span className="gradient-text">Dashboard</span></h1>
            <p>Welcome back, {user?.name} — manage your academy</p>
          </div>
          <div className="admin-header-actions">
            {tab === 'courses' && (
              <button className="btn-primary" onClick={openNewCourse} style={{ padding: '10px 20px', fontSize: '14px' }}>
                + Add Course
              </button>
            )}
          </div>
        </div>

        {message && (
          <div className={`alert alert-${message.type}`} style={{ marginBottom: '24px' }}>
            {message.type === 'success' ? '✅' : '❌'} {message.text}
          </div>
        )}

        {/* OVERVIEW TAB */}
        {tab === 'overview' && (
          <div className="admin-overview">
            <div className="dash-stats">
              <div className="dash-stat-card card">
                <div className="stat-icon">👥</div>
                <div>
                  <div className="stat-val">{stats.totalStudents || 0}</div>
                  <div className="stat-lbl">Total Students</div>
                </div>
              </div>
              <div className="dash-stat-card card">
                <div className="stat-icon">📚</div>
                <div>
                  <div className="stat-val">{stats.totalCourses || 0}</div>
                  <div className="stat-lbl">Active Courses</div>
                </div>
              </div>
              <div className="dash-stat-card card">
                <div className="stat-icon">📈</div>
                <div>
                  <div className="stat-val">{courses.reduce((a, c) => a + (c.enrolledCount || 0), 0)}</div>
                  <div className="stat-lbl">Total Enrollments</div>
                </div>
              </div>
              <div className="dash-stat-card card">
                <div className="stat-icon">🚀</div>
                <div>
                  <div className="stat-val">Active</div>
                  <div className="stat-lbl">Platform Status</div>
                </div>
              </div>
            </div>

            <div className="overview-grid">
              <div className="card recent-students-panel">
                <div className="panel-header">
                  <h3>Recent Registrations</h3>
                  <button className="link-btn" onClick={() => setTab('students')}>View All →</button>
                </div>
                <div className="recent-list">
                  {(stats.recentStudents || []).map(s => (
                    <div key={s._id} className="recent-item">
                      <div className="recent-avatar">{s.name?.slice(0, 2).toUpperCase()}</div>
                      <div>
                        <div className="recent-name">{s.name}</div>
                        <div className="recent-email">{s.email}</div>
                      </div>
                      <div className="recent-date">{new Date(s.createdAt).toLocaleDateString()}</div>
                    </div>
                  ))}
                  {(!stats.recentStudents || stats.recentStudents.length === 0) && (
                    <div style={{ color: 'var(--text-muted)', padding: '20px', textAlign: 'center', fontSize: '14px' }}>
                      No students yet
                    </div>
                  )}
                </div>
              </div>

              <div className="card course-summary-panel">
                <div className="panel-header">
                  <h3>Course Summary</h3>
                  <button className="link-btn" onClick={() => setTab('courses')}>Manage →</button>
                </div>
                <div className="course-summary-list">
                  {courses.slice(0, 5).map(c => (
                    <div key={c._id} className="summary-item">
                      <span className="summary-icon">{c.icon}</span>
                      <span className="summary-title">{c.title}</span>
                      <span className="summary-count">{c.enrolledCount || 0} enrolled</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* STUDENTS TAB */}
        {tab === 'students' && (
          <div className="admin-students">
            <div className="tab-toolbar">
              <input
                type="text"
                className="search-input"
                placeholder="🔍 Search students by name or email..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
              />
              <span className="result-count">{filteredStudents.length} students</span>
            </div>

            <div className="admin-table-wrap card">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Student</th>
                    <th>Email</th>
                    <th>Phone</th>
                    <th>Courses</th>
                    <th>Joined</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredStudents.map(student => (
                    <tr key={student._id}>
                      <td>
                        <div className="table-student">
                          <div className="table-avatar">{student.name?.slice(0, 2).toUpperCase()}</div>
                          <span>{student.name}</span>
                        </div>
                      </td>
                      <td className="text-muted">{student.email}</td>
                      <td className="text-muted">{student.phone}</td>
                      <td>
                        <span className="badge badge-primary">{student.enrolledCourses?.length || 0}</span>
                      </td>
                      <td className="text-muted">{new Date(student.createdAt).toLocaleDateString()}</td>
                      <td>
                        <span className={`badge badge-${student.isActive ? 'success' : 'error'}`}>
                          {student.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td>
                        <button
                          className="action-btn danger"
                          onClick={() => deleteStudent(student._id)}
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                  {filteredStudents.length === 0 && (
                    <tr>
                      <td colSpan={7} style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
                        No students found
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* COURSES TAB */}
        {tab === 'courses' && (
          <div className="admin-courses">
            <div className="admin-courses-grid">
              {courses.map(course => (
                <div key={course._id} className="admin-course-card card">
                  <div className="admin-course-top">
                    <span className="big-icon">{course.icon}</span>
                    <div className="admin-course-actions">
                      <button className="action-btn" onClick={() => openEditCourse(course)}>Edit</button>
                      <button className="action-btn danger" onClick={() => deleteCourse(course._id)}>Delete</button>
                    </div>
                  </div>
                  <h3>{course.title}</h3>
                  <p>{course.description.slice(0, 90)}...</p>
                  <div className="admin-course-meta">
                    <span className="badge badge-primary">{course.level}</span>
                    <span className="text-muted" style={{ fontSize: '13px' }}>⏱ {course.duration}</span>
                    <span className="text-muted" style={{ fontSize: '13px' }}>👥 {course.enrolledCount || 0}</span>
                  </div>
                </div>
              ))}
              <div className="add-course-card card" onClick={openNewCourse}>
                <div className="add-icon">+</div>
                <span>Add New Course</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* COURSE MODAL */}
      {showCourseModal && (
        <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && setShowCourseModal(false)}>
          <div className="modal-box card">
            <div className="modal-header">
              <h2>{editingCourse ? 'Edit Course' : 'Add New Course'}</h2>
              <button className="modal-close" onClick={() => setShowCourseModal(false)}>✕</button>
            </div>
            <form onSubmit={saveCourse} className="modal-form">
              <div className="form-row">
                <div className="form-group">
                  <label>Course Title</label>
                  <input
                    type="text"
                    value={courseForm.title}
                    onChange={e => setCourseForm(p => ({ ...p, title: e.target.value }))}
                    placeholder="e.g. Full-Stack Web Development"
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Duration</label>
                  <input
                    type="text"
                    value={courseForm.duration}
                    onChange={e => setCourseForm(p => ({ ...p, duration: e.target.value }))}
                    placeholder="e.g. 6 Months"
                    required
                  />
                </div>
              </div>
              <div className="form-group">
                <label>Description</label>
                <textarea
                  value={courseForm.description}
                  onChange={e => setCourseForm(p => ({ ...p, description: e.target.value }))}
                  placeholder="Describe what students will learn..."
                  rows={3}
                  required
                  style={{ width: '100%', padding: '13px 16px', background: 'var(--bg-elevated)', border: '1.5px solid var(--border)', borderRadius: 'var(--radius)', color: 'var(--text)', fontSize: '15px', resize: 'vertical', outline: 'none', fontFamily: 'var(--font-body)' }}
                />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Category</label>
                  <select value={courseForm.category} onChange={e => setCourseForm(p => ({ ...p, category: e.target.value }))}>
                    {CATEGORIES.map(c => <option key={c}>{c}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label>Level</label>
                  <select value={courseForm.level} onChange={e => setCourseForm(p => ({ ...p, level: e.target.value }))}>
                    {['Beginner', 'Intermediate', 'Advanced'].map(l => <option key={l}>{l}</option>)}
                  </select>
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Icon</label>
                  <div className="icon-picker">
                    {ICONS.map(icon => (
                      <button
                        key={icon}
                        type="button"
                        className={`icon-opt ${courseForm.icon === icon ? 'selected' : ''}`}
                        onClick={() => setCourseForm(p => ({ ...p, icon }))}
                      >
                        {icon}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="form-group">
                  <label>Tags (comma separated)</label>
                  <input
                    type="text"
                    value={courseForm.tags}
                    onChange={e => setCourseForm(p => ({ ...p, tags: e.target.value }))}
                    placeholder="React, Node.js, MongoDB"
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn-outline" onClick={() => setShowCourseModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary" disabled={saving}>
                  {saving ? <><span className="spinner" /> Saving...</> : editingCourse ? 'Update Course' : 'Create Course'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
