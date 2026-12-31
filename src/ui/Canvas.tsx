import { useRef, useState } from 'react';
import { StyleSheet, View, type GestureResponderEvent } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import type { Stroke } from '@/game/types';
import { useT } from '@/i18n';
import { Button, Choice } from './kit';
import { C, noSelect } from './theme';

const SIZE = 1000;
const MAX = 800;
const STEP = 7;

/** Suaviza passando curvas pelos pontos médios. */
export function toPath(p: number[]) {
  if (p.length < 4) return `M${p[0]} ${p[1]} l0.1 0.1`;
  let d = `M${p[0]} ${p[1]}`;
  for (let i = 2; i < p.length - 2; i += 2) {
    d += ` Q${p[i]} ${p[i + 1]} ${Math.round((p[i] + p[i + 2]) / 2)} ${Math.round((p[i + 1] + p[i + 3]) / 2)}`;
  }
  return d + ` L${p[p.length - 2]} ${p[p.length - 1]}`;
}

const Line = ({ stroke }: { stroke: Omit<Stroke, 'by'> }) => (
  <Path d={toPath(stroke.pts)} stroke={stroke.color} strokeWidth={stroke.width} strokeLinecap="round" strokeLinejoin="round" fill="none" />
);

export function Paper({ strokes }: { strokes: Stroke[] }) {
  return (
    <View style={s.paper}>
      <Svg width="100%" height="100%" viewBox={`0 0 ${SIZE} ${SIZE}`} pointerEvents="none">
        {strokes.map((x, i) => (
          <Line key={i} stroke={x} />
        ))}
      </Svg>
    </View>
  );
}

export function Canvas({
  strokes,
  color,
  onStroke,
  onPass,
}: {
  strokes: Stroke[];
  color: string;
  onStroke: (s: Omit<Stroke, 'by'>) => void;
  onPass: () => void;
}) {
  const { t } = useT();
  const [pts, setPts] = useState<number[]>([]);
  const [width, setWidth] = useState(14);
  const [done, setDone] = useState(false);
  const box = useRef(1);
  const brushes = t('brushes', { returnObjects: true }) as string[];

  const at = (e: GestureResponderEvent) => {
    const clamp = (n: number) => Math.max(0, Math.min(SIZE, Math.round((n / box.current) * SIZE)));
    return [clamp(e.nativeEvent.locationX), clamp(e.nativeEvent.locationY)];
  };
  return (
    <View style={{ gap: 12 }}>
      <View
        accessibilityLabel={t('modes.draw')}
        style={[s.paper, noSelect, { touchAction: 'none' } as object]}
        onLayout={(e) => (box.current = e.nativeEvent.layout.width || 1)}
        onStartShouldSetResponder={() => !done}
        onMoveShouldSetResponder={() => !done}
        onResponderTerminationRequest={() => false}
        onResponderGrant={(e) => setPts(at(e))}
        onResponderMove={(e) => {
          const [x, y] = at(e);
          setPts((p) => {
            if (p.length >= MAX || Math.hypot(x - p[p.length - 2], y - p[p.length - 1]) < STEP) return p;
            return [...p, x, y];
          });
        }}
        onResponderRelease={() => setDone(true)}
        onResponderTerminate={() => setDone(true)}
      >
        <Svg width="100%" height="100%" viewBox={`0 0 ${SIZE} ${SIZE}`} pointerEvents="none">
          {strokes.map((x, i) => (
            <Line key={i} stroke={x} />
          ))}
          {pts.length ? <Line stroke={{ color, width, pts }} /> : null}
        </Svg>
      </View>
      <Choice
        value={width}
        onChange={setWidth}
        options={[6, 14, 28].map((value, i) => ({ value, label: brushes[i] }))}
      />
      {done ? (
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <Button
            kind="soft"
            label={t('undo')}
            style={{ flex: 1 }}
            onPress={() => {
              setPts([]);
              setDone(false);
            }}
          />
          <Button label={t('confirmStroke')} style={{ flex: 2 }} onPress={() => onStroke({ color, width, pts })} />
        </View>
      ) : (
        <Button kind="text" label={t('skip')} onPress={onPass} />
      )}
    </View>
  );
}

const s = StyleSheet.create({
  paper: { width: '100%', aspectRatio: 1, backgroundColor: C.cream, borderRadius: 18, overflow: 'hidden' },
});
