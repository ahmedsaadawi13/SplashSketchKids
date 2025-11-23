import React from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../../components/Navbar';

const ChildDashboard: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="kid-mode">
      <Navbar />
      <div className="container">
        <h1 style={{ color: 'white', marginBottom: '48px', textAlign: 'center', fontSize: '48px' }}>
          🎨 Let's Create! 🎨
        </h1>

        <div className="grid grid-2" style={{ gap: '32px' }}>
          <div
            className="card"
            style={{
              cursor: 'pointer',
              textAlign: 'center',
              padding: '48px',
              background: 'linear-gradient(135deg, #FF6B6B, #FF8E53)',
              color: 'white',
            }}
            onClick={() => navigate('/draw')}
          >
            <div style={{ fontSize: '72px', marginBottom: '16px' }}>✏️</div>
            <h2 style={{ fontSize: '32px' }}>Draw Something New</h2>
          </div>

          <div
            className="card"
            style={{
              cursor: 'pointer',
              textAlign: 'center',
              padding: '48px',
              background: 'linear-gradient(135deg, #4ECDC4, #44A08D)',
              color: 'white',
            }}
            onClick={() => navigate('/templates')}
          >
            <div style={{ fontSize: '72px', marginBottom: '16px' }}>🎨</div>
            <h2 style={{ fontSize: '32px' }}>Color a Template</h2>
          </div>

          <div
            className="card"
            style={{
              cursor: 'pointer',
              textAlign: 'center',
              padding: '48px',
              background: 'linear-gradient(135deg, #F093FB, #F5576C)',
              color: 'white',
            }}
            onClick={() => navigate('/gallery')}
          >
            <div style={{ fontSize: '72px', marginBottom: '16px' }}>🖼️</div>
            <h2 style={{ fontSize: '32px' }}>My Drawings</h2>
          </div>

          <div
            className="card"
            style={{
              cursor: 'pointer',
              textAlign: 'center',
              padding: '48px',
              background: 'linear-gradient(135deg, #FFE66D, #FFBE0B)',
              color: 'white',
            }}
            onClick={() => navigate('/challenges')}
          >
            <div style={{ fontSize: '72px', marginBottom: '16px' }}>🏆</div>
            <h2 style={{ fontSize: '32px' }}>Challenges</h2>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChildDashboard;
