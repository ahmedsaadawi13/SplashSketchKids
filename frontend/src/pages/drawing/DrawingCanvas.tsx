import React, { useState, useRef } from 'react';
import { Stage, Layer, Line, Rect, Circle } from 'react-konva';
import { useNavigate } from 'react-router-dom';
import Navbar from '../../components/Navbar';
import { drawingsApi } from '../../api/drawings';
import { useAuth } from '../../context/AuthContext';

interface DrawingLine {
  tool: string;
  points: number[];
  stroke: string;
  strokeWidth: number;
}

const DrawingCanvas: React.FC = () => {
  const [tool, setTool] = useState('pen');
  const [lines, setLines] = useState<DrawingLine[]>([]);
  const [color, setColor] = useState('#FF6B6B');
  const [brushSize, setBrushSize] = useState(5);
  const [isDrawing, setIsDrawing] = useState(false);
  const [saving, setSaving] = useState(false);
  const stageRef = useRef<any>(null);
  const navigate = useNavigate();
  const { user } = useAuth();

  const colors = [
    '#FF6B6B', '#4ECDC4', '#45B7D1', '#FFA07A', '#98D8C8',
    '#FFD93D', '#6BCF7F', '#C06C84', '#355C7D', '#2C3E50'
  ];

  const handleMouseDown = (e: any) => {
    setIsDrawing(true);
    const pos = e.target.getStage().getPointerPosition();
    setLines([...lines, { tool, points: [pos.x, pos.y], stroke: color, strokeWidth: brushSize }]);
  };

  const handleMouseMove = (e: any) => {
    if (!isDrawing) return;

    const stage = e.target.getStage();
    const point = stage.getPointerPosition();
    const lastLine = lines[lines.length - 1];
    lastLine.points = lastLine.points.concat([point.x, point.y]);

    setLines(lines.slice(0, -1).concat(lastLine));
  };

  const handleMouseUp = () => {
    setIsDrawing(false);
  };

  const handleClear = () => {
    setLines([]);
  };

  const handleUndo = () => {
    setLines(lines.slice(0, -1));
  };

  const handleSave = async () => {
    if (!stageRef.current) return;

    setSaving(true);
    try {
      const uri = stageRef.current.toDataURL();

      // Convert data URL to blob
      const response = await fetch(uri);
      const blob = await response.blob();

      const formData = new FormData();
      formData.append('image', blob, 'drawing.png');
      formData.append('child_id', '1'); // In real app, select child
      formData.append('title', `Drawing ${new Date().toLocaleString()}`);
      formData.append('json_data', JSON.stringify({ lines }));

      await drawingsApi.create(formData);

      alert('Drawing saved successfully!');
      navigate('/gallery');
    } catch (error) {
      console.error('Failed to save drawing:', error);
      alert('Failed to save drawing');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <Navbar />
      <div className="container">
        <div className="canvas-container">
          <div className="canvas-toolbar">
            <div style={{ display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap' }}>
              <button
                className={`btn ${tool === 'pen' ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setTool('pen')}
              >
                ✏️ Pen
              </button>
              <button
                className={`btn ${tool === 'eraser' ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setTool('eraser')}
              >
                🧹 Eraser
              </button>

              <div style={{ marginLeft: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <label>Size:</label>
                <input
                  type="range"
                  min="1"
                  max="20"
                  value={brushSize}
                  onChange={(e) => setBrushSize(parseInt(e.target.value))}
                  style={{ width: '100px' }}
                />
                <span>{brushSize}px</span>
              </div>

              <div className="color-picker" style={{ marginLeft: '16px' }}>
                {colors.map((c) => (
                  <div
                    key={c}
                    className={`color-option ${color === c ? 'active' : ''}`}
                    style={{ backgroundColor: c }}
                    onClick={() => setColor(c)}
                  />
                ))}
              </div>
            </div>

            <div style={{ display: 'flex', gap: '12px', marginTop: '12px' }}>
              <button className="btn btn-secondary" onClick={handleUndo}>
                ↶ Undo
              </button>
              <button className="btn btn-secondary" onClick={handleClear}>
                🗑️ Clear
              </button>
              <button className="btn btn-success" onClick={handleSave} disabled={saving}>
                {saving ? 'Saving...' : '💾 Save'}
              </button>
              <button className="btn" onClick={() => navigate('/dashboard')}>
                ← Back
              </button>
            </div>
          </div>

          <Stage
            width={800}
            height={600}
            onMouseDown={handleMouseDown}
            onMousemove={handleMouseMove}
            onMouseup={handleMouseUp}
            ref={stageRef}
            style={{ background: 'white', cursor: 'crosshair' }}
          >
            <Layer>
              {lines.map((line, i) => (
                <Line
                  key={i}
                  points={line.points}
                  stroke={line.tool === 'eraser' ? 'white' : line.stroke}
                  strokeWidth={line.strokeWidth}
                  tension={0.5}
                  lineCap="round"
                  lineJoin="round"
                  globalCompositeOperation={
                    line.tool === 'eraser' ? 'destination-out' : 'source-over'
                  }
                />
              ))}
            </Layer>
          </Stage>
        </div>
      </div>
    </div>
  );
};

export default DrawingCanvas;
