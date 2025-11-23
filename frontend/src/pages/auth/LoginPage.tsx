import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const LoginPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await login(email, password);
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.response?.data?.error?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container" style={{ maxWidth: '400px', marginTop: '80px' }}>
      <div className="card">
        <h1 style={{ textAlign: 'center', marginBottom: '24px', color: 'var(--primary)' }}>
          🎨 SplashSketchKids
        </h1>
        <h2 style={{ textAlign: 'center', marginBottom: '32px' }}>Login</h2>

        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Email</label>
            <input
              type="email"
              className="input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              placeholder="Enter your email"
            />
          </div>

          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              className="input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              placeholder="Enter your password"
            />
          </div>

          <button type="submit" className="btn btn-primary btn-block btn-large" disabled={loading}>
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>

        <p style={{ textAlign: 'center', marginTop: '24px' }}>
          Don't have an account?{' '}
          <Link to="/register" style={{ color: 'var(--primary)', fontWeight: 'bold' }}>
            Register
          </Link>
        </p>

        <div style={{ marginTop: '32px', padding: '16px', background: 'var(--light)', borderRadius: '8px' }}>
          <p style={{ fontSize: '14px', marginBottom: '8px', fontWeight: 'bold' }}>Demo Credentials:</p>
          <p style={{ fontSize: '12px' }}>Admin: admin@demo.splashsketch.com / admin123</p>
          <p style={{ fontSize: '12px' }}>Teacher: teacher@demo.splashsketch.com / teacher123</p>
          <p style={{ fontSize: '12px' }}>Parent: parent@demo.splashsketch.com / parent123</p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
