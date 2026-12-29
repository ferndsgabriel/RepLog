import { Colors } from '@/src/constants/theme';
import { useColorScheme } from '@/src/hooks/use-color-scheme';
import Feather from '@expo/vector-icons/Feather';
import { router } from 'expo-router';
import { ReactNode, useState } from 'react';
import { ActivityIndicator, Alert, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, TextInputProps, TextProps, View, ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import type { Option } from '../lib/catalog';

export type IconName = React.ComponentProps<typeof Feather>['name'];
export const useColors = () => Colors[useColorScheme() === 'dark' ? 'dark' : 'light'];

export function notify(title: string, message = '') {
  if (Platform.OS === 'web') window.alert([title, message].filter(Boolean).join('\n')); else Alert.alert(title, message);
}
export function confirm(title: string, message: string, action: string, onYes: () => void) {
  if (Platform.OS === 'web') { if (window.confirm(`${title}\n${message}`)) onYes(); return; }
  Alert.alert(title, message, [{ text: 'Cancelar', style: 'cancel' }, { text: action, style: 'destructive', onPress: onYes }]);
}

/** Tela com título, rolagem e botão de voltar opcional. `footer` fica fixo embaixo. */
export function Screen({ title, subtitle, back, tabs, footer, children }: { title: string; subtitle?: string; back?: boolean; tabs?: boolean; footer?: ReactNode; children: ReactNode }) {
  const c = useColors(), inset = useSafeAreaInsets();
  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: c.background }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={[s.screen, { paddingTop: inset.top + 16, paddingBottom: tabs || footer ? 24 : inset.bottom + 32 }]}>
        <View style={s.row}>
          {back && <IconButton icon="arrow-left" label="Voltar" onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))} />}
          <View style={{ flex: 1 }}>
            <Txt kind="title">{title}</Txt>
            {!!subtitle && <Txt kind="muted">{subtitle}</Txt>}
          </View>
        </View>
        {children}
      </ScrollView>
      {footer && <View style={[s.footer, { backgroundColor: c.backgroundCard, borderColor: c.borderColor, paddingBottom: inset.bottom + 12 }]}><View style={s.footerIn}>{footer}</View></View>}
    </KeyboardAvoidingView>
  );
}
export function Txt({ kind = 'body', color, style, ...p }: TextProps & { kind?: 'title' | 'heading' | 'body' | 'muted' | 'big'; color?: string }) {
  const c = useColors();
  return <Text {...p} style={[s[kind], { color: color ?? (kind === 'muted' ? c.muted : c.text) }, style]} />;
}
export function Card({ title, right, highlight, style, children }: { title?: string; right?: ReactNode; highlight?: boolean; style?: ViewStyle; children?: ReactNode }) {
  const c = useColors();
  return (
    <View style={[s.card, { backgroundColor: highlight ? c.mainLight : c.backgroundCard, borderColor: c.borderColor }, style]}>
      {(title || right) && <View style={s.row}><Txt kind="heading" style={{ flex: 1 }}>{title}</Txt>{right}</View>}
      {children}
    </View>
  );
}
export function Row({ children, wrap }: { children: ReactNode; wrap?: boolean }) { return <View style={[s.row, wrap && { flexWrap: 'wrap' }]}>{children}</View>; }

export function Button({ label, icon, kind = 'primary', loading, disabled, onPress, grow }: { label: string; icon?: IconName; kind?: 'primary' | 'soft' | 'danger' | 'black'; loading?: boolean; disabled?: boolean; grow?: boolean; onPress: () => void }) {
  const c = useColors(), off = disabled || loading;
  const color = kind === 'primary' || kind === 'black' ? '#fff' : kind === 'danger' ? c.danger : c.accent;
  return (
    <Pressable accessibilityRole="button" accessibilityState={{ disabled: !!off, busy: !!loading }} disabled={off} onPress={onPress}
      style={({ pressed }) => [s.button, grow && { flex: 1 }, { backgroundColor: kind === 'primary' ? c.main : kind === 'black' ? '#000' : c.field, opacity: off ? 0.5 : pressed ? 0.8 : 1 }]}>
      {loading ? <ActivityIndicator size="small" color={color} /> : icon && <Feather name={icon} size={18} color={color} />}
      <Text style={[s.buttonText, { color }]}>{label}</Text>
    </Pressable>
  );
}
export function IconButton({ icon, label, onPress, color, children, disabled }: { icon?: IconName; label: string; onPress: () => void; color?: string; children?: ReactNode; disabled?: boolean }) {
  const c = useColors();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} disabled={disabled} onPress={onPress} style={({ pressed }) => [s.iconButton, { backgroundColor: c.field, opacity: disabled ? 0.35 : pressed ? 0.7 : 1 }]}>
      {children ?? <Feather name={icon!} size={18} color={color ?? c.text} />}
    </Pressable>
  );
}
/** Escolha única ou múltipla. `ordered` numera as escolhas na ordem em que foram tocadas. */
export function Chips<T>({ label, options, value, onChange, ordered }: { label?: string; options: Option<T>[]; value: T | T[] | undefined; ordered?: boolean; onChange: (v: T) => void }) {
  const c = useColors();
  const hint = !Array.isArray(value) && options.find((o) => o.value === value)?.hint;
  return (
    <View style={{ gap: 8 }}>
      {!!label && <Txt style={s.label}>{label}</Txt>}
      <View style={s.chips}>
        {options.map((o) => {
          const i = Array.isArray(value) ? value.indexOf(o.value) : -1, on = Array.isArray(value) ? i >= 0 : o.value === value;
          return (
            <Pressable key={String(o.value)} accessibilityRole="button" accessibilityState={{ selected: on }} onPress={() => onChange(o.value)} style={[s.chip, { backgroundColor: on ? c.main : c.field }]}>
              <Text style={{ color: on ? '#fff' : c.text, fontWeight: '600' }}>{ordered && on ? `${i + 1}. ` : ''}{o.label}</Text>
            </Pressable>
          );
        })}
      </View>
      {!!hint && <Txt kind="muted">{hint}</Txt>}
    </View>
  );
}
export const toggle = <T,>(list: T[], v: T) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);

export function Field({ label, ...p }: TextInputProps & { label: string }) {
  const c = useColors();
  return (
    <View style={{ gap: 6, flex: p.multiline ? undefined : 1 }}>
      <Txt style={s.label}>{label}</Txt>
      <TextInput accessibilityLabel={label} placeholderTextColor={c.muted} {...p} style={[s.input, { backgroundColor: c.field, color: c.text }, p.multiline && { minHeight: 76, textAlignVertical: 'top' }]} />
    </View>
  );
}
export const toNumber = (t: string) => { const n = Number(t.replace(',', '.')); return t.trim() && Number.isFinite(n) && n >= 0 ? n : undefined; };
const show = (n?: number) => (n === undefined ? '' : String(n).replace('.', ','));

/** Número com botões de − e +, que também aceita digitação. */
export function Stepper({ label, value, step = 1, min = 0, max = 999, unit, onChange }: { label: string; value: number; step?: number; min?: number; max?: number; unit?: string; onChange: (n: number) => void }) {
  const c = useColors();
  const [draft, setDraft] = useState<string>();
  const put = (n: number) => { setDraft(undefined); onChange(Math.min(max, Math.max(min, Math.round(n * 100) / 100))); };
  return (
    <View style={[s.stepper, { backgroundColor: c.field }]}>
      <Pressable accessibilityRole="button" accessibilityLabel={`Diminuir ${label}`} onPress={() => put(value - step)} style={s.step}><Feather name="minus" size={18} color={c.accent} /></Pressable>
      <View style={{ flex: 1, alignItems: 'center' }}>
        <TextInput accessibilityLabel={label} keyboardType="decimal-pad" selectTextOnFocus value={draft ?? show(value)}
          onChangeText={(t) => { setDraft(t); const n = toNumber(t); if (n !== undefined && n >= min && n <= max) onChange(n); }} onBlur={() => setDraft(undefined)}
          style={[s.stepInput, { color: c.text }]} />
        {!!unit && <Text style={[s.unit, { color: c.muted }]}>{unit}</Text>}
      </View>
      <Pressable accessibilityRole="button" accessibilityLabel={`Aumentar ${label}`} onPress={() => put(value + step)} style={s.step}><Feather name="plus" size={18} color={c.accent} /></Pressable>
    </View>
  );
}
/** Stepper com título ao lado, para formulários. */
export function StepperField(p: React.ComponentProps<typeof Stepper>) {
  return <View style={s.row}><Txt style={[s.label, { flex: 1 }]}>{p.label}</Txt><View style={{ width: 160 }}><Stepper {...p} /></View></View>;
}
export function Empty({ icon, text, children }: { icon: IconName; text: string; children?: ReactNode }) {
  const c = useColors();
  return <Card style={{ alignItems: 'center', paddingVertical: 28 }}><Feather name={icon} size={32} color={c.accent} /><Txt style={{ textAlign: 'center' }}>{text}</Txt>{children}</Card>;
}
export function LinkRow({ icon, title, text, onPress }: { icon: IconName; title: string; text?: string; onPress: () => void }) {
  const c = useColors();
  return (
    <Pressable accessibilityRole="button" onPress={onPress}><Card><View style={s.row}>
      <Feather name={icon} size={22} color={c.accent} />
      <View style={{ flex: 1 }}><Txt style={s.label}>{title}</Txt>{!!text && <Txt kind="muted">{text}</Txt>}</View>
      <Feather name="chevron-right" size={20} color={c.muted} />
    </View></Card></Pressable>
  );
}
const s = StyleSheet.create({
  screen: { paddingHorizontal: 16, gap: 16, width: '100%', maxWidth: 640, alignSelf: 'center' },
  footer: { borderTopWidth: 1, paddingTop: 12, paddingHorizontal: 16 }, footerIn: { width: '100%', maxWidth: 608, alignSelf: 'center', gap: 8 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  title: { fontSize: 26, fontWeight: '700' }, heading: { fontSize: 17, fontWeight: '700' }, body: { fontSize: 15, lineHeight: 21 }, muted: { fontSize: 13, lineHeight: 18 },
  big: { fontSize: 36, fontWeight: '700' }, label: { fontSize: 15, fontWeight: '600' },
  card: { borderRadius: 16, borderWidth: 1, padding: 16, gap: 12 },
  button: { minHeight: 48, borderRadius: 12, paddingHorizontal: 16, flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'center' }, buttonText: { fontSize: 15, fontWeight: '700' },
  iconButton: { width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 }, chip: { minHeight: 40, paddingHorizontal: 14, borderRadius: 20, justifyContent: 'center' },
  input: { borderRadius: 12, padding: 12, fontSize: 16, minHeight: 48, width: '100%' },
  stepper: { flexDirection: 'row', alignItems: 'center', borderRadius: 12, height: 50 }, step: { width: 40, height: 50, alignItems: 'center', justifyContent: 'center' },
  stepInput: { fontSize: 18, fontWeight: '700', textAlign: 'center', width: '100%', padding: 0 }, unit: { fontSize: 11 },
});
