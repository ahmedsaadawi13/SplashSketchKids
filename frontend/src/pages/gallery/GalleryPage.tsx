import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import Navbar from '../../components/Navbar';
import { drawingsApi } from '../../api/drawings';

const GalleryPage: React.FC = () => {
  const [drawings, setDrawings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchParams] = useSearchParams();

  useEffect(() => {
    const fetchDrawings = async () => {
      try {
        const childId = searchParams.get('child_id');
        const params: any = {};
        if (childId) {
          params.child_id = childId;
        }

        const response = await drawingsApi.getAll(params);
        setDrawings(response.data);
      } catch (error) {
        console.error('Failed to fetch drawings:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchDrawings();
  }, [searchParams]);

  if (loading) {
    return <div className="loading">Loading gallery...</div>;
  }

  return (
    <div>
      <Navbar />
      <div className="container">
        <h1 style={{ color: 'white', marginBottom: '32px' }}>🎨 Art Gallery</h1>

        {drawings.length > 0 ? (
          <div className="gallery-grid">
            {drawings.map((drawing) => (
              <div key={drawing.id} className="gallery-item">
                <div
                  style={{
                    width: '100%',
                    height: '200px',
                    background: 'var(--light)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '48px',
                  }}
                >
                  🖼️
                </div>
                <div className="gallery-item-info">
                  <h3>{drawing.title}</h3>
                  <p style={{ fontSize: '14px', color: '#666', marginTop: '4px' }}>
                    {new Date(drawing.created_at).toLocaleDateString()}
                  </p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="card">
            <h2>No drawings yet!</h2>
            <p style={{ marginTop: '12px' }}>
              Start creating amazing artwork and it will appear here.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default GalleryPage;
