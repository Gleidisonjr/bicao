import { Image, View } from 'react-native';
import { ART } from '@/data/art';

type Spot = { s: number; x: number; y: number; r: number };
/** Uma figura vira um trio; duas ou três formam uma cena. Medidas relativas ao quadro. */
const SCENES: Record<number, Spot[]> = {
  1: [
    { s: 0.36, x: 0.02, y: 0.5, r: -14 },
    { s: 0.36, x: 0.62, y: 0.5, r: 14 },
    { s: 0.62, x: 0.19, y: 0.12, r: 0 },
  ],
  2: [
    { s: 0.62, x: 0.02, y: 0.06, r: -5 },
    { s: 0.5, x: 0.48, y: 0.4, r: 7 },
  ],
  3: [
    { s: 0.46, x: 0.0, y: 0.38, r: -8 },
    { s: 0.46, x: 0.54, y: 0.38, r: 8 },
    { s: 0.52, x: 0.24, y: 0.02, r: 0 },
  ],
};

export function WordArt({ art, size = 170 }: { art?: number[]; size?: number }) {
  const keys = (art ?? []).filter((k) => ART[k] !== undefined).slice(0, 3);
  if (!keys.length) return null;
  const spots = SCENES[keys.length];
  return (
    <View style={{ width: size, height: size * 0.9 }} aria-hidden importantForAccessibility="no-hide-descendants">
      {spots.map((p, i) => (
        <Image
          key={i}
          source={ART[keys.length === 1 ? keys[0] : keys[i]]}
          resizeMode="contain"
          style={{
            position: 'absolute',
            width: p.s * size,
            height: p.s * size,
            left: p.x * size,
            top: p.y * size,
            transform: [{ rotate: `${p.r}deg` }],
          }}
        />
      ))}
    </View>
  );
}
