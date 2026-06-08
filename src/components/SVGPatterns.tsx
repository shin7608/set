import React from 'react';
import { COLORS_HEX } from '../utils/gameLogic';

export default function SVGPatterns() {
  return (
    <svg
      id="global-patterns-defs"
      style={{
        position: 'absolute',
        width: '0',
        height: '0',
        overflow: 'hidden',
      }}
      aria-hidden="true"
    >
      <defs>
        {(Object.keys(COLORS_HEX) as unknown as Array<keyof typeof COLORS_HEX>).map((key) => {
          const colorIndex = Number(key) as keyof typeof COLORS_HEX;
          const color = COLORS_HEX[colorIndex];
          return (
            <pattern
              key={colorIndex}
              id={`stripes-${colorIndex}`}
              width="6"
              height="6"
              patternTransform="rotate(45 0 0)"
              patternUnits="userSpaceOnUse"
            >
              <line
                x1="0"
                y1="0"
                x2="0"
                y2="6"
                stroke={color}
                strokeWidth="2"
              />
            </pattern>
          );
        })}
      </defs>
    </svg>
  );
}
