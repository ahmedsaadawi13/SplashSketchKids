import React from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../../components/Navbar';

const TeacherDashboard: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div>
      <Navbar />
      <div className="container">
        <h1 style={{ color: 'white', marginBottom: '32px' }}>Teacher Dashboard</h1>

        <div className="grid grid-3">
          <div className="card" style={{ cursor: 'pointer' }} onClick={() => navigate('/gallery')}>
            <h2>📚 My Classes</h2>
            <p>View and manage your classes</p>
          </div>

          <div className="card" style={{ cursor: 'pointer' }} onClick={() => navigate('/challenges')}>
            <h2>🏆 Challenges</h2>
            <p>Create and review challenges</p>
          </div>

          <div className="card" style={{ cursor: 'pointer' }} onClick={() => navigate('/gallery')}>
            <h2>🎨 Student Work</h2>
            <p>View student drawings</p>
          </div>
        </div>

        <div className="card" style={{ marginTop: '24px' }}>
          <h2>Quick Actions</h2>
          <div style={{ display: 'flex', gap: '12px', marginTop: '16px', flexWrap: 'wrap' }}>
            <button className="btn btn-primary" onClick={() => navigate('/templates')}>
              Browse Templates
            </button>
            <button className="btn btn-secondary" onClick={() => navigate('/draw')}>
              Try Drawing
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TeacherDashboard;
