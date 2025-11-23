import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const RegisterPage: React.FC = () => {
  const [formData, setFormData] = useState({
    tenant_name: '',
    tenant_type: 'school',
    admin_name: '',
    admin_email: '',
    admin_password: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await register(formData);
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.response?.data?.error?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  return (
    <div className="container" style={{ maxWidth: '500px', marginTop: '40px' }}>
      <div className="card">
        <h1 style={{ textAlign: 'center', marginBottom: '24px', color: 'var(--primary)' }}>
          🎨 SplashSketchKids
        </h1>
        <h2 style={{ textAlign: 'center', marginBottom: '32px' }}>Create Account</h2>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Organization Name</label>
            <input
              type="text"
              name="tenant_name"
              className="input"
              value={formData.tenant_name}
              onChange={handleChange}
              required
              placeholder="e.g., My School"
            />
          </div>

          <div className="form-group">
            <label>Organization Type</label>
            <select
              name="tenant_type"
              className="input"
              value={formData.tenant_type}
              onChange={handleChange}
              required
            >
              <option value="school">School</option>
              <option value="family">Family</option>
              <option value="organization">Organization</option>
            </select>
          </div>

          <div className="form-group">
            <label>Your Name</label>
            <input
              type="text"
              name="admin_name"
              className="input"
              value={formData.admin_name}
              onChange={handleChange}
              required
              placeholder="Enter your name"
            />
          </div>

          <div className="form-group">
            <label>Email</label>
            <input
              type="email"
              name="admin_email"
              className="input"
              value={formData.admin_email}
              onChange={handleChange}
              required
              placeholder="Enter your email"
            />
          </div>

          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              name="admin_password"
              className="input"
              value={formData.admin_password}
              onChange={handleChange}
              required
              placeholder="At least 8 characters"
              minLength={8}
            />
          </div>

          <button type="submit" className="btn btn-primary btn-block btn-large" disabled={loading}>
            {loading ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>

        <p style={{ textAlign: 'center', marginTop: '24px' }}>
          Already have an account?{' '}
          <Link to="/login" style={{ color: 'var(--primary)', fontWeight: 'bold' }}>
            Login
          </Link>
        </p>
      </div>
    </div>
  );
};

export default RegisterPage;
