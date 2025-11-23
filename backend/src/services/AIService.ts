// AI Service - Stub implementation for drawing prompts and color suggestions
// In production, this would call external AI APIs (OpenAI, etc.)

export class AIService {
  private static drawingPrompts = [
    'Draw a happy dinosaur playing in the park',
    'Draw your dream house with a garden',
    'Draw a friendly robot helper',
    'Draw a magical unicorn in a forest',
    'Draw a spaceship traveling to Mars',
    'Draw your favorite animal at the zoo',
    'Draw a superhero saving the day',
    'Draw a colorful butterfly garden',
    'Draw an underwater adventure with fish',
    'Draw a birthday party with balloons',
    'Draw a cozy treehouse',
    'Draw a race car crossing the finish line',
    'Draw a princess in a castle',
    'Draw a fun playground',
    'Draw your family having a picnic',
    'Draw a farm with animals',
    'Draw a pirate ship on the ocean',
    'Draw a rainbow after the rain',
    'Draw a winter wonderland with snow',
    'Draw a jungle with wild animals',
  ];

  private static colorPalettes = [
    { name: 'Ocean', colors: ['#0077BE', '#48D1CC', '#87CEEB', '#4682B4', '#00CED1'] },
    { name: 'Sunset', colors: ['#FF6B6B', '#FFA500', '#FFD700', '#FF69B4', '#FF4500'] },
    { name: 'Forest', colors: ['#228B22', '#32CD32', '#90EE90', '#8FBC8F', '#006400'] },
    { name: 'Rainbow', colors: ['#FF0000', '#FF7F00', '#FFFF00', '#00FF00', '#0000FF', '#4B0082', '#9400D3'] },
    { name: 'Pastel', colors: ['#FFB3BA', '#FFDFBA', '#FFFFBA', '#BAFFC9', '#BAE1FF'] },
    { name: 'Neon', colors: ['#FF006E', '#FFBE0B', '#3A86FF', '#8338EC', '#FB5607'] },
    { name: 'Earth', colors: ['#8B4513', '#D2691E', '#CD853F', '#F4A460', '#DEB887'] },
    { name: 'Candy', colors: ['#FF1493', '#FF69B4', '#FFB6C1', '#FFC0CB', '#FF91A4'] },
  ];

  // Get random drawing prompts
  static async getDrawingIdeas(count: number = 3): Promise<string[]> {
    const shuffled = [...this.drawingPrompts].sort(() => 0.5 - Math.random());
    return shuffled.slice(0, count);
  }

  // Get color suggestions for a drawing
  static async getColorSuggestions(drawingType?: string): Promise<any> {
    // In a real implementation, this would analyze the drawing type
    // and return contextual color suggestions
    const randomPalette = this.colorPalettes[Math.floor(Math.random() * this.colorPalettes.length)];

    return {
      palette: randomPalette,
      suggestions: {
        primary: randomPalette.colors[0],
        secondary: randomPalette.colors[1],
        accent: randomPalette.colors[2],
      },
    };
  }

  // Analyze drawing (stub - would use image recognition AI)
  static async analyzeDrawing(imagePath: string): Promise<any> {
    // Stub implementation - return random positive feedback
    const feedback = [
      'Great use of colors!',
      'Very creative design!',
      'Love the details!',
      'Wonderful imagination!',
      'Keep up the great work!',
    ];

    const randomFeedback = feedback[Math.floor(Math.random() * feedback.length)];

    return {
      feedback: randomFeedback,
      skills_detected: ['creativity', 'color_usage', 'detail_work'],
      encouragement: 'You\'re doing an amazing job!',
    };
  }
}
