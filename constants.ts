
import { Frame } from './types.ts';

export const FRAMES: Frame[] = [
  {
    id: 1,
    emoji: '🩵',
    text: 'Yo estoy con el #NorteDeVeracruz, ¿y tú?',
    gradientClasses: 'from-cyan-400 to-blue-500',
    gradientColors: ['#22d3ee', '#3b82f6'],
    textColor: 'text-white',
    borderColor: 'border-blue-500'
  },
  {
    id: 2,
    emoji: '💪',
    text: 'Juntos con el #NorteDeVeracruz, ¿y tú?',
    gradientClasses: 'from-amber-400 to-orange-500',
    gradientColors: ['#fbbf24', '#f97316'],
    textColor: 'text-white',
    borderColor: 'border-amber-500'
  },
  {
    id: 3,
    emoji: '🌈',
    text: 'Unidos con el #NorteDeVeracruz, ¿y tú?',
    gradientClasses: 'from-violet-400 to-purple-500',
    gradientColors: ['#a78bfa', '#a855f7'],
    textColor: 'text-white',
    borderColor: 'border-violet-500'
  },
  {
    id: 4,
    emoji: '❤️',
    text: 'Mi corazón con #NorteDeVeracruz',
    gradientClasses: 'from-red-400 to-pink-500',
    gradientColors: ['#f87171', '#ec4899'],
    textColor: 'text-white',
    borderColor: 'border-red-500',
  },
  {
    id: 5,
    emoji: '🇲🇽',
    text: 'Fuerza #NorteDeVeracruz',
    gradientClasses: 'from-green-400 to-emerald-500',
    gradientColors: ['#4ade80', '#10b981'],
    textColor: 'text-white',
    borderColor: 'border-green-600',
  },
  {
    id: 6,
    emoji: '🤝',
    text: 'Apoyando al #NorteDeVeracruz',
    gradientClasses: 'from-sky-400 to-indigo-500',
    gradientColors: ['#38bdf8', '#6366f1'],
    textColor: 'text-white',
    borderColor: 'border-blue-500',
  },
];

export const VERACRUZ_LOCATIONS: string[] = [
  'Poza Rica, Veracruz',
  'Tuxpan, Veracruz',
  'Álamo, Veracruz',
  'Papantla, Veracruz',
  'Pánuco, Veracruz',
  'Tantoyuca, Veracruz',
  'Cerro Azul, Veracruz',
  'Naranjos, Veracruz',
  'Tihuatlán, Veracruz',
  'Coatzintla, Veracruz',
  'El Higo, Veracruz',
  'Tempoal, Veracruz',
  'Tamiahua, Veracruz',
  'Cazones de Herrera, Veracruz',
  // Major Mexican cities for broader support
  'Ciudad de México, CDMX',
  'Guadalajara, Jalisco',
  'Monterrey, Nuevo León',
  'Puebla, Puebla',
  'Querétaro, Querétaro',
  'Mérida, Yucatán',
  'Tijuana, Baja California',
  'Cancún, Quintana Roo',
];