import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import './Auth.css';

export default function Register() {
  const [form, setForm] = useState({ name: '', email: '', phone: '', courseId: '', password: '', confirmPassword: '' });
  const [courses, setCourses] = useState([]);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [serverError, setServerError] = useState('');
  const [showPass, setShowPass] = useState(false);
  const { register, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (user) navigate(user.role === 'admin' ? '/admin' : '/dashboard');
    api.get('/courses').then(({ data }) => setCourses(data.courses || [])).catch(() => {});
    const courseId = location.state?.courseId;
    if (courseId) setForm(p => ({ ...p, courseId }));
  }, [user, navigate, location.state]);

  const validate = () => {
    const errs = {};
    if (!form.name.trim() || form.name.trim().length < 2) errs.name = 'Name must be at least 2 characters';
    if (!/^\S+@\S+\.\S+$/.test(form.email)) errs.email = 'Enter a valid email address';
    if (!form.phone.trim()) errs.phone = 'Phone number is required';
    if (form.password.length < 6) errs.password = 'Password must be at least 6 characters';
    if (form.password !== form.confirmPassword) errs.confirmPassword = 'Passwords do not match';
    return errs;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(p => ({ ...p, [name]: value }));
    if (errors[name]) setErrors(p => ({ ...p, [name]: '' }));
    setServerError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) return setErrors(errs);
    setLoading(true);
    try {
      const { confirmPassword, ...payload } = form;
      const data = await register(payload);
      navigate(data.user.role === 'admin' ? '/admin' : '/dashboard');
    } catch (err) {
      setServerError(err.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page grid-bg">
      <div className="auth-glow" />
      <div className="auth-container">
        <div className="auth-card card">
          <div className="auth-header">
            <Link to="/" className="auth-logo">
              <span className="logo-icon">TX</span>
              <span className="logo-text">TECH <span>X</span> ACADEMY</span>
            </Link>
            <h1>Create Your Account</h1>
            <p>Join thousands of students building their tech future</p>
          </div>

          {serverError && (
            <div className="alert alert-error">❌ {serverError}</div>
          )}

          <form onSubmit={handleSubmit} noValidate>
            <div className="form-row">
              <div className="form-group">
                <label>Full Name</label>
                <input
                  type="text"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Ali Hassan"
                  className={errors.name ? 'error' : ''}
                />
                {errors.name && <span className="error-text">⚠ {errors.name}</span>}
              </div>
              <div className="form-group">
                <label>Email Address</label>
                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="ali@example.com"
                  className={errors.email ? 'error' : ''}
                />
                {errors.email && <span className="error-text">⚠ {errors.email}</span>}
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Phone Number</label>
                <input
                  type="tel"
                  name="phone"
                  value={form.phone}
                  onChange={handleChange}
                  placeholder="+92-300-1234567"
                  className={errors.phone ? 'error' : ''}
                />
                {errors.phone && <span className="error-text">⚠ {errors.phone}</span>}
              </div>
              <div className="form-group">
                <label>Select Course (Optional)</label>
                <select name="courseId" value={form.courseId} onChange={handleChange}>
                  <option value="">Choose a course...</option>
                  {courses.map(c => (
                    <option key={c._id} value={c._id}>{c.title}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="form-row">
              <div className="form-group password-group">
                <label>Password</label>
                <div className="input-wrap">
                  <input
                    type={showPass ? 'text' : 'password'}
                    name="password"
                    value={form.password}
                    onChange={handleChange}
                    placeholder="Min. 6 characters"
                    className={errors.password ? 'error' : ''}
                  />
                  <button type="button" className="toggle-pass" onClick={() => setShowPass(p => !p)}>
                    {showPass ? '🙈' : '👁'}
                  </button>
                </div>
                {errors.password && <span className="error-text">⚠ {errors.password}</span>}
              </div>
              <div className="form-group">
                <label>Confirm Password</label>
                <input
                  type="password"
                  name="confirmPassword"
                  value={form.confirmPassword}
                  onChange={handleChange}
                  placeholder="Repeat password"
                  className={errors.confirmPassword ? 'error' : ''}
                />
                {errors.confirmPassword && <span className="error-text">⚠ {errors.confirmPassword}</span>}
              </div>
            </div>

            <div className="password-strength">
              {form.password && (
                <div className="strength-bar">
                  {[1,2,3,4].map(i => (
                    <div
                      key={i}
                      className="strength-segment"
                      style={{
                        background: form.password.length >= i * 3
                          ? form.password.length < 6 ? 'var(--error)'
                          : form.password.length < 9 ? 'var(--warning)'
                          : 'var(--success)'
                          : 'var(--bg-elevated)'
                      }}
                    />
                  ))}
                  <span className="strength-label">
                    {form.password.length < 6 ? 'Weak' : form.password.length < 9 ? 'Good' : 'Strong'}
                  </span>
                </div>
              )}
            </div>

            <button type="submit" className="btn-primary submit-btn" disabled={loading}>
              {loading ? <><span className="spinner" /> Creating Account...</> : 'Create Account →'}
            </button>
          </form>

          <p className="auth-switch">
            Already have an account? <Link to="/login">Sign In</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
