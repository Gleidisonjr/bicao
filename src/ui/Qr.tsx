import qrcode from 'qrcode-generator';
import { useMemo } from 'react';
import { View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

export const SITE = 'https://gleidisonjr.github.io/bicao';
export const inviteUrl = (code: string) => `${SITE}/?sala=${code}`;

export function Qr({ code, size }: { code: string; size: number }) {
  const { d, n } = useMemo(() => {
    const qr = qrcode(0, 'M');
    qr.addData(inviteUrl(code));
    qr.make();
    const n = qr.getModuleCount();
    let d = '';
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (qr.isDark(y, x)) d += `M${x} ${y}h1v1h-1z`;
    return { d, n };
  }, [code]);
  return (
    <View accessibilityRole="image" accessibilityLabel={`QR code ${code}`} style={{ backgroundColor: '#FFFFFF', padding: size * 0.08, borderRadius: 14, alignSelf: 'center' }}>
      <Svg width={size * 0.84} height={size * 0.84} viewBox={`0 0 ${n} ${n}`}>
        <Path d={d} fill="#000000" />
      </Svg>
    </View>
  );
}
