export interface Frame {
  id: number;
  emoji: string;
  text: string;
  // For Tailwind UI buttons
  gradientClasses: string;
  // For Canvas rendering [startColor, endColor]
  gradientColors: [string, string];
  textColor: string;
  borderColor: string;
}