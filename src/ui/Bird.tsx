import Svg, { Circle, Ellipse, Path } from 'react-native-svg';
import { C } from './theme';

/** Convidado: bico curto. Bicão: o bico entrega. */
export function Bird({ color, big, size = 48 }: { color: string; big?: boolean; size?: number }) {
  return (
    <Svg width={big ? size * 1.45 : size} height={size} viewBox={big ? '0 0 145 100' : '0 0 100 100'} pointerEvents="none">
      <Path d="M40 16 C34 4 44 0 46 8 C50 -2 60 2 54 16 Z" fill={color} />
      <Circle cx={48} cy={54} r={40} fill={color} />
      {big ? (
        <>
          <Path d="M72 34 C96 14 134 20 140 58 C141 68 134 72 129 66 C120 58 98 72 74 70 Z" fill={C.beak} />
          <Path d="M72 34 C96 14 134 20 140 58 C128 38 98 36 73 48 Z" fill={C.yolk} />
          <Path d="M124 30 C134 36 139 46 140 58 C141 68 134 72 129 66 C126 63 124 62 121 62 C126 52 127 40 124 30 Z" fill={C.ink} />
        </>
      ) : (
        <Path d="M78 44 Q100 50 97 57 Q90 66 77 62 Z" fill={C.yolk} />
      )}
      <Circle cx={60} cy={44} r={15} fill="#FFFFFF" />
      <Circle cx={64} cy={45} r={7} fill={C.ink} />
      <Circle cx={66} cy={42} r={2.4} fill="#FFFFFF" />
      <Path d="M18 58 Q32 78 50 72 Q40 90 26 82 Q16 74 18 58 Z" fill="#00000026" />
    </Svg>
  );
}

/** O tucano da casa, usado na abertura e no ícone. */
export function Toucan({ width }: { width: number }) {
  return (
    <Svg width={width} height={width * 0.62} viewBox="0 0 420 260" pointerEvents="none">
      <Path d="M96 34 C82 4 108 -2 114 20 C122 -6 150 2 134 34 Z" fill={C.ink} />
      <Path d="M20 260 C4 120 44 26 124 26 C204 26 236 92 226 170 C222 210 214 236 206 260 Z" fill={C.ink} />
      <Path d="M112 260 C96 196 120 138 178 128 C214 122 228 146 226 172 C222 212 214 238 206 260 Z" fill={C.cream} />
      <Path d="M192 74 C262 14 392 22 412 136 C416 160 398 172 382 156 C346 122 270 176 198 160 Z" fill={C.beak} />
      <Path d="M192 74 C262 14 392 22 412 136 C376 74 276 74 196 112 Z" fill={C.yolk} />
      <Path d="M362 52 C392 72 408 100 412 136 C416 160 398 172 382 156 C374 148 366 144 357 141 C372 114 374 80 362 52 Z" fill={C.ink} />
      <Path d="M206 118 C262 100 316 98 356 112" stroke={C.beakDark} strokeWidth={5} strokeLinecap="round" fill="none" />
      <Ellipse cx={158} cy={92} rx={36} ry={38} fill={C.mint} />
      <Circle cx={160} cy={92} r={24} fill="#FFFFFF" />
      <Circle cx={168} cy={92} r={12} fill={C.ink} />
      <Circle cx={172} cy={87} r={4} fill="#FFFFFF" />
      <Path d="M128 50 Q152 36 178 52" stroke={C.cream} strokeWidth={7} strokeLinecap="round" fill="none" />
    </Svg>
  );
}
