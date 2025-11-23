import { AIService } from '../services/AIService';

describe('AIService', () => {
  describe('Drawing ideas', () => {
    it('should return drawing ideas', async () => {
      const ideas = await AIService.getDrawingIdeas(3);

      expect(ideas).toHaveLength(3);
      expect(typeof ideas[0]).toBe('string');
    });

    it('should return different number of ideas', async () => {
      const ideas = await AIService.getDrawingIdeas(5);

      expect(ideas).toHaveLength(5);
    });
  });

  describe('Color suggestions', () => {
    it('should return color suggestions', async () => {
      const suggestions = await AIService.getColorSuggestions();

      expect(suggestions).toHaveProperty('palette');
      expect(suggestions).toHaveProperty('suggestions');
      expect(suggestions.palette).toHaveProperty('name');
      expect(suggestions.palette).toHaveProperty('colors');
      expect(Array.isArray(suggestions.palette.colors)).toBe(true);
    });
  });

  describe('Drawing analysis', () => {
    it('should analyze drawing', async () => {
      const analysis = await AIService.analyzeDrawing('/path/to/image.png');

      expect(analysis).toHaveProperty('feedback');
      expect(analysis).toHaveProperty('skills_detected');
      expect(analysis).toHaveProperty('encouragement');
      expect(Array.isArray(analysis.skills_detected)).toBe(true);
    });
  });
});
