import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../../components/Navbar';
import { challengesApi } from '../../api/challenges';

const ChallengesPage: React.FC = () => {
  const [challenges, setChallenges] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchChallenges = async () => {
      try {
        const response = await challengesApi.getAll({ status: 'active' });
        setChallenges(response.data);
      } catch (error) {
        console.error('Failed to fetch challenges:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchChallenges();
  }, []);

  if (loading) {
    return <div className="loading">Loading challenges...</div>;
  }

  return (
    <div>
      <Navbar />
      <div className="container">
        <h1 style={{ color: 'white', marginBottom: '32px' }}>🏆 Drawing Challenges</h1>

        {challenges.length > 0 ? (
          <div className="grid grid-2">
            {challenges.map((challenge) => (
              <div key={challenge.id} className="card">
                <h2>{challenge.title}</h2>
                <p style={{ marginTop: '12px', marginBottom: '16px' }}>{challenge.description}</p>
                <div style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
                  <span
                    style={{
                      padding: '4px 12px',
                      background: 'var(--primary)',
                      color: 'white',
                      borderRadius: '12px',
                      fontSize: '14px',
                    }}
                  >
                    {challenge.difficulty}
                  </span>
                  <span
                    style={{
                      padding: '4px 12px',
                      background: 'var(--secondary)',
                      color: 'white',
                      borderRadius: '12px',
                      fontSize: '14px',
                    }}
                  >
                    {challenge.status}
                  </span>
                </div>
                <p style={{ fontSize: '14px', color: '#666', marginBottom: '16px' }}>
                  Ends: {new Date(challenge.end_date).toLocaleDateString()}
                </p>
                <button className="btn btn-primary btn-block" onClick={() => navigate('/draw')}>
                  Join Challenge
                </button>
              </div>
            ))}
          </div>
        ) : (
          <div className="card">
            <h2>No active challenges</h2>
            <p style={{ marginTop: '12px' }}>
              Check back soon for exciting drawing challenges!
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ChallengesPage;
