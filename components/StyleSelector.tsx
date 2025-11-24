import React from 'react';
import { DesignStyle } from '../types';

interface StyleSelectorProps {
  onSelectStyle: (style: DesignStyle) => void;
  isLoading: boolean;
}

const STYLES: DesignStyle[] = [
  {
    id: 'scandi',
    name: 'Scandinavian',
    prompt: 'Redesign this room in a bright, airy Scandinavian style with minimal furniture, light wood textures, white walls, and cozy textiles.',
    image: 'https://picsum.photos/seed/scandi/200/200'
  },
  {
    id: 'midcentury',
    name: 'Mid-Century',
    prompt: 'Redesign this room in Mid-Century Modern style with teak wood furniture, organic curves, geometric patterns, and retro colors like olive green and mustard.',
    image: 'https://picsum.photos/seed/mcm/200/200'
  },
  {
    id: 'industrial',
    name: 'Industrial',
    prompt: 'Redesign this room in Industrial style with exposed brick, metal accents, leather furniture, concrete textures, and dramatic lighting.',
    image: 'https://picsum.photos/seed/industrial/200/200'
  },
  {
    id: 'boho',
    name: 'Bohemian',
    prompt: 'Redesign this room in Bohemian style with many plants, layered rugs, rattan furniture, eclectic patterns, and warm earth tones.',
    image: 'https://picsum.photos/seed/boho/200/200'
  },
  {
    id: 'minimalist',
    name: 'Minimalist',
    prompt: 'Redesign this room in Ultra Minimalist style with monochromatic color palette, hidden storage, clean lines, and decluttered surfaces.',
    image: 'https://picsum.photos/seed/minimal/200/200'
  },
];

export const StyleSelector: React.FC<StyleSelectorProps> = ({ onSelectStyle, isLoading }) => {
  return (
    <div className="w-full overflow-x-auto pb-4 scrollbar-hide">
      <div className="flex space-x-4 min-w-max px-1">
        {STYLES.map((style) => (
          <button
            key={style.id}
            onClick={() => onSelectStyle(style)}
            disabled={isLoading}
            className="group relative flex flex-col items-center flex-shrink-0 w-32 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <div className="w-32 h-24 rounded-lg overflow-hidden shadow-md group-hover:shadow-xl transition-shadow mb-2">
              <img 
                src={style.image} 
                alt={style.name} 
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-black/10 group-hover:bg-transparent transition-colors" />
            </div>
            <span className="text-xs font-medium text-gray-700 group-hover:text-purple-600 transition-colors">
              {style.name}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
};
