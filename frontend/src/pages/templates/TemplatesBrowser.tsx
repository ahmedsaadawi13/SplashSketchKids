import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../../components/Navbar';
import { templatesApi } from '../../api/templates';

const TemplatesBrowser: React.FC = () => {
  const [templates, setTemplates] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const fetchTemplates = async () => {
      try {
        const response = await templatesApi.getAll({ category: category || undefined });
        setTemplates(response.data);
      } catch (error) {
        console.error('Failed to fetch templates:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchTemplates();
  }, [category]);

  if (loading) {
    return <div className="loading">Loading templates...</div>;
  }

  return (
    <div>
      <Navbar />
      <div className="container">
        <h1 style={{ color: 'white', marginBottom: '32px' }}>Drawing Templates</h1>

        <div className="card" style={{ marginBottom: '24px' }}>
          <label style={{ marginRight: '12px', fontWeight: 'bold' }}>Filter by category:</label>
          <select
            className="input"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            style={{ maxWidth: '300px' }}
          >
            <option value="">All Categories</option>
            <option value="animals">Animals</option>
            <option value="cars">Cars</option>
            <option value="characters">Characters</option>
            <option value="letters">Letters</option>
            <option value="nature">Nature</option>
            <option value="space">Space</option>
            <option value="food">Food</option>
          </select>
        </div>

        {templates.length > 0 ? (
          <div className="gallery-grid">
            {templates.map((template) => (
              <div
                key={template.id}
                className="gallery-item"
                onClick={() => navigate('/draw')}
              >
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
                  🎨
                </div>
                <div className="gallery-item-info">
                  <h3>{template.title}</h3>
                  <p style={{ fontSize: '14px', color: '#666', marginTop: '4px' }}>
                    {template.category} • {template.difficulty}
                  </p>
                  <button className="btn btn-primary" style={{ marginTop: '12px', width: '100%' }}>
                    Start Drawing
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="card">
            <p>No templates found in this category.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default TemplatesBrowser;
