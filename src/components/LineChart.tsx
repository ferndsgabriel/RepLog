import { useState } from 'react';
import { View } from 'react-native';
import Svg, { Circle, Line, Path, Rect, Text as SvgText } from 'react-native-svg';
import { Txt, useColors } from './ui';

export type ChartPoint = { date: string; value: number };
const day = (d: string) => { const x = new Date(d); return `${String(x.getDate()).padStart(2, '0')}/${String(x.getMonth() + 1).padStart(2, '0')}`; };
export const fmt = (n: number) => (Math.round(n * 10) / 10).toLocaleString('pt-BR');

/** Gráfico de linha no tempo. Toque em um ponto para ver o valor. */
export default function LineChart({ data, unit, label, height = 190 }: { data: ChartPoint[]; unit: string; label: string; height?: number }) {
  const c = useColors();
  const [width, setWidth] = useState(0);
  const [picked, setPicked] = useState<number>();
  if (!data.length) return null;
  const sel = picked !== undefined && picked < data.length ? picked : data.length - 1;
  const values = data.map((d) => d.value), lo = Math.min(...values), hi = Math.max(...values), pad = (hi - lo) * 0.15 || Math.max(1, hi * 0.05);
  const y0 = Math.max(0, lo - pad), y1 = hi + pad, L = 48, R = 14, T = 10, B = 24;
  const times = data.map((d) => Date.parse(d.date)), t0 = times[0], span = times[times.length - 1] - t0;
  const x = (i: number) => (span ? L + ((times[i] - t0) / span) * (width - L - R) : L + (width - L - R) / 2);
  const y = (v: number) => T + (1 - (v - y0) / (y1 - y0)) * (height - T - B);
  const pick = (px: number) => setPicked(data.reduce((b, _, i) => (Math.abs(x(i) - px) < Math.abs(x(b) - px) ? i : b), 0));
  return (
    <View onLayout={(e) => setWidth(e.nativeEvent.layout.width)} accessible accessibilityLabel={`${label}: de ${fmt(values[0])} para ${fmt(values[values.length - 1])} ${unit}, ${data.length} registros`}>
      <Txt><Txt kind="heading">{fmt(data[sel].value)} {unit}</Txt>  <Txt kind="muted">{day(data[sel].date)}</Txt></Txt>
      {width > 0 && (
        <Svg width={width} height={height}>
          {[0, 0.5, 1].map((f) => { const v = lo === hi ? lo : lo + (hi - lo) * f; return (lo !== hi || f === 0) && [
            <Line key={`l${f}`} x1={L} x2={width - R} y1={y(v)} y2={y(v)} stroke={c.muted} strokeOpacity={0.25} />,
            <SvgText key={`t${f}`} x={L - 8} y={y(v) + 4} fontSize={11} fill={c.muted} textAnchor="end">{fmt(v)}</SvgText>]; })}
          <Path d={data.map((d, i) => `${i ? 'L' : 'M'}${x(i)},${y(d.value)}`).join(' ')} stroke={c.accent} strokeWidth={2} fill="none" strokeLinejoin="round" />
          {data.map((d, i) => (i === sel || data.length <= 20) && <Circle key={i} cx={x(i)} cy={y(d.value)} r={i === sel ? 6 : 3.5} fill={c.accent} stroke={c.backgroundCard} strokeWidth={2} />)}
          <SvgText x={span ? L : width / 2} y={height - 6} fontSize={11} fill={c.muted} textAnchor={span ? 'start' : 'middle'}>{day(data[0].date)}</SvgText>
          {span > 0 && <SvgText x={width - R} y={height - 6} fontSize={11} fill={c.muted} textAnchor="end">{day(data[data.length - 1].date)}</SvgText>}
          <Rect x={0} y={0} width={width} height={height} fill="transparent" onPress={(e) => pick(e.nativeEvent.locationX)} />
        </Svg>
      )}
    </View>
  );
}
