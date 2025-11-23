import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../../components/Navbar';
import { childrenApi } from '../../api/children';

const ParentDashboard: React.FC = () => {
  const [children, setChildren] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchChildren = async () => {
      try {
        const response = await childrenApi.getAll();
        setChildren(response.data);
      } catch (error) {
        console.error('Failed to fetch children:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchChildren();
  }, []);

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  return (
    <div>
      <Navbar />
      <div className="container">
        <h1 style={{ color: 'white', marginBottom: '32px' }}>Parent Dashboard</h1>

        <div className="card">
          <h2 style={{ marginBottom: '24px' }}>My Children</h2>
          {children.length > 0 ? (
            <div className="grid grid-3">
              {children.map((child) => (
                <div
                  key={child.id}
                  className="card"
                  style={{ cursor: 'pointer', background: 'var(--light)' }}
                  onClick={() => navigate(`/gallery?child_id=${child.id}`)}
                >
                  <h3>{child.display_name}</h3>
                  <p style={{ marginTop: '8px' }}>View drawings →</p>
                </div>
              ))}
            </div>
          ) : (
            <p>No children found. Contact your administrator to add children.</p>
          )}
        </div>

        <div className="card">
          <h2>Quick Actions</h2>
          <div style={{ display: 'flex', gap: '12px', marginTop: '16px', flexWrap: 'wrap' }}>
            <button className="btn btn-primary" onClick={() => navigate('/gallery')}>
              View All Drawings
            </button>
            <button className="btn btn-secondary" onClick={() => navigate('/challenges')}>
              View Challenges
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ParentDashboard;
