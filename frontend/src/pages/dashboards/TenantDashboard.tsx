import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../../components/Navbar';
import apiClient from '../../api/client';

const TenantDashboard: React.FC = () => {
  const [dashboard, setDashboard] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const response = await apiClient.get('/tenant/dashboard');
        setDashboard(response.data.data);
      } catch (error) {
        console.error('Failed to fetch dashboard:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, []);

  if (loading) {
    return <div className="loading">Loading dashboard...</div>;
  }

  return (
    <div>
      <Navbar />
      <div className="container">
        <h1 style={{ color: 'white', marginBottom: '32px' }}>Admin Dashboard</h1>

        <div className="stats-grid">
          <div className="stat-card">
            <h3>{dashboard?.summary?.children_count || 0}</h3>
            <p>Total Children</p>
          </div>
          <div className="stat-card">
            <h3>{dashboard?.summary?.drawings_count || 0}</h3>
            <p>Total Drawings</p>
          </div>
          <div className="stat-card">
            <h3>{dashboard?.summary?.classes_count || 0}</h3>
            <p>Total Classes</p>
          </div>
          <div className="stat-card">
            <h3>{dashboard?.summary?.users_count || 0}</h3>
            <p>Total Users</p>
          </div>
        </div>

        <div className="grid grid-2">
          <div className="card">
            <h2 style={{ marginBottom: '24px' }}>Quick Actions</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <button className="btn btn-primary btn-large" onClick={() => navigate('/templates')}>
                Browse Templates
              </button>
              <button className="btn btn-secondary btn-large" onClick={() => navigate('/challenges')}>
                View Challenges
              </button>
              <button className="btn btn-success btn-large" onClick={() => navigate('/gallery')}>
                View Gallery
              </button>
            </div>
          </div>

          <div className="card">
            <h2 style={{ marginBottom: '16px' }}>Recent Drawings</h2>
            {dashboard?.recent_drawings?.length > 0 ? (
              <div style={{ maxHeight: '300px', overflow: 'auto' }}>
                {dashboard.recent_drawings.map((drawing: any) => (
                  <div
                    key={drawing.id}
                    style={{
                      padding: '12px',
                      borderBottom: '1px solid var(--light)',
                      cursor: 'pointer',
                    }}
                    onClick={() => navigate('/gallery')}
                  >
                    <strong>{drawing.title}</strong>
                    <p style={{ fontSize: '14px', color: '#666', marginTop: '4px' }}>
                      {new Date(drawing.created_at).toLocaleDateString()}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <p>No drawings yet</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TenantDashboard;
