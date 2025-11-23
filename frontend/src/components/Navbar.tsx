import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar: React.FC = () => {
  const { user, tenant, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <nav className="navbar">
      <div className="navbar-brand" onClick={() => navigate('/dashboard')} style={{ cursor: 'pointer' }}>
        🎨 SplashSketchKids
      </div>
      <div className="navbar-menu">
        {user && (
          <>
            <span style={{ marginRight: '16px' }}>
              {user.name} ({user.role})
            </span>
            {tenant && <span style={{ marginRight: '16px' }}>| {tenant.name}</span>}
            <button className="btn btn-secondary" onClick={() => navigate('/dashboard')}>
              Dashboard
            </button>
            <button className="btn btn-primary" onClick={logout}>
              Logout
            </button>
          </>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
