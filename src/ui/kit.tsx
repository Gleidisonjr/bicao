import Icon from '@expo/vector-icons/MaterialCommunityIcons';
import { useRouter } from 'expo-router';
import { useState, type ReactNode } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type StyleProp,
  type TextInputProps,
  type TextProps,
  type ViewStyle,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useT } from '@/i18n';
import type { Player } from '@/game/types';
import { Bird } from './Bird';
import { buzz } from './haptics';
import { C, F, noSelect, plume } from './theme';

type Variant = 'show' | 'title' | 'strong' | 'body' | 'small';
export function T({ v = 'body', color, center, style, ...p }: TextProps & { v?: Variant; color?: string; center?: boolean }) {
  return <Text {...p} style={[s[v], color ? { color } : null, center ? { textAlign: 'center' } : null, style]} />;
}

export function Screen({
  title,
  onBack,
  children,
  footer,
  scroll = true,
}: {
  title?: string;
  onBack?: () => void;
  children: ReactNode;
  footer?: ReactNode;
  scroll?: boolean;
}) {
  const router = useRouter();
  const { t } = useT();
  const back = onBack ?? (() => (router.canGoBack() ? router.back() : router.replace('/')));
  return (
    <SafeAreaView style={s.screen}>
      <KeyboardAvoidingView style={s.column} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        {title !== undefined && (
          <View style={s.header}>
            <IconButton icon="arrow-left" label={t('back')} onPress={back} />
            <T v="title" numberOfLines={1} style={{ flex: 1 }} accessibilityRole="header">
              {title}
            </T>
          </View>
        )}
        {scroll ? (
          <ScrollView contentContainerStyle={s.content} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
            {children}
          </ScrollView>
        ) : (
          <View style={[s.content, { flex: 1 }]}>{children}</View>
        )}
        {footer ? <View style={s.footer}>{footer}</View> : null}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

export function Button({
  label,
  onPress,
  kind = 'main',
  disabled,
  icon,
  style,
}: {
  label: string;
  onPress: () => void;
  kind?: 'main' | 'soft' | 'danger' | 'text';
  disabled?: boolean;
  icon?: string;
  style?: StyleProp<ViewStyle>;
}) {
  const look = {
    main: { bg: C.beak, edge: C.beakDark, fg: C.ink },
    soft: { bg: C.panel, edge: C.line, fg: C.cream },
    danger: { bg: C.red, edge: C.redDark, fg: '#FFFFFF' },
    text: { bg: 'transparent', edge: 'transparent', fg: C.muted },
  }[kind];
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      onPress={() => {
        buzz.tap();
        onPress();
      }}
      style={({ pressed }) => [
        s.button,
        noSelect,
        {
          backgroundColor: look.bg,
          borderBottomColor: look.edge,
          borderBottomWidth: pressed || kind === 'text' ? 0 : 4,
          marginTop: pressed && kind !== 'text' ? 4 : 0,
          opacity: disabled ? 0.45 : 1,
        },
        style,
      ]}
    >
      {icon ? <Icon name={icon as never} size={20} color={look.fg} /> : null}
      <T v="strong" color={look.fg} center style={{ fontSize: 17, flexShrink: 1 }}>
        {label}
      </T>
    </Pressable>
  );
}

export function IconButton({ icon, label, onPress, color = C.cream }: { icon: string; label: string; onPress: () => void; color?: string }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={6}
      onPress={() => {
        buzz.tap();
        onPress();
      }}
      style={({ pressed }) => [s.icon, noSelect, { opacity: pressed ? 0.5 : 1 }]}
    >
      <Icon name={icon as never} size={24} color={color} />
    </Pressable>
  );
}

/** Convite de papel com picotes laterais. */
export function Ticket({ children, style, top }: { children: ReactNode; style?: StyleProp<ViewStyle>; top?: ReactNode }) {
  return (
    <View style={[s.ticket, style]}>
      {top ? (
        <>
          <View style={s.ticketTop}>{top}</View>
          <View style={s.tear}>
            <View style={[s.notch, { left: -11 }]} />
            <View style={s.dash} />
            <View style={[s.notch, { right: -11 }]} />
          </View>
        </>
      ) : null}
      <View style={s.ticketBody}>{children}</View>
    </View>
  );
}

export function Section({ title, right, children }: { title: string; right?: ReactNode; children: ReactNode }) {
  return (
    <View style={{ gap: 12 }}>
      <View style={s.row}>
        <T v="strong" style={{ flex: 1, fontSize: 18 }} accessibilityRole="header">
          {title}
        </T>
        {right}
      </View>
      {children}
    </View>
  );
}

export function Link({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" onPress={onPress} hitSlop={10} style={noSelect}>
      <T v="strong" color={C.yolk} style={{ fontSize: 15 }}>
        {label}
      </T>
    </Pressable>
  );
}

export function Field(p: TextInputProps & { paper?: boolean }) {
  const [focus, setFocus] = useState(false);
  const { paper, style, ...rest } = p;
  return (
    <TextInput
      placeholderTextColor={paper ? '#8C8567' : '#86ABA4'}
      accessibilityLabel={p.placeholder}
      {...rest}
      onFocus={(e) => {
        setFocus(true);
        p.onFocus?.(e);
      }}
      onBlur={(e) => {
        setFocus(false);
        p.onBlur?.(e);
      }}
      style={[
        s.field,
        paper ? { backgroundColor: '#FFFBF0', color: C.ink, borderColor: C.creamDim } : null,
        focus ? { borderColor: C.beak } : null,
        Platform.OS === 'web' ? ({ outlineStyle: 'none' } as object) : null,
        style,
      ]}
    />
  );
}

export function Choice<X extends string | number>({
  options,
  value,
  onChange,
}: {
  options: { value: X; label: string }[];
  value: X;
  onChange: (v: X) => void;
}) {
  return (
    <View style={s.choice} accessibilityRole="radiogroup">
      {options.map((o) => {
        const on = o.value === value;
        return (
          <Pressable
            key={String(o.value)}
            accessibilityRole="radio"
            accessibilityState={{ checked: on }}
            onPress={() => {
              buzz.tap();
              onChange(o.value);
            }}
            style={[s.choiceItem, noSelect, on ? { backgroundColor: C.cream } : null]}
          >
            <T v="strong" center color={on ? C.ink : C.muted} style={{ fontSize: 15 }} numberOfLines={1}>
              {o.label}
            </T>
          </Pressable>
        );
      })}
    </View>
  );
}

export function Toggle({ label, sub, value, onChange }: { label: string; sub?: string; value: boolean; onChange: (v: boolean) => void }) {
  return (
    <Pressable
      accessibilityRole="switch"
      accessibilityState={{ checked: value }}
      accessibilityLabel={label}
      onPress={() => {
        buzz.tap();
        onChange(!value);
      }}
      style={[s.row, noSelect, { minHeight: 48 }]}
    >
      <View style={{ flex: 1 }}>
        <T>{label}</T>
        {sub ? <T v="small">{sub}</T> : null}
      </View>
      <View style={[s.track, { backgroundColor: value ? C.mint : C.line }]}>
        <View style={[s.knob, { alignSelf: value ? 'flex-end' : 'flex-start' }]} />
      </View>
    </Pressable>
  );
}

export function PlayerRow({
  player,
  note,
  right,
  dim,
  big,
  paper,
}: {
  player: Pick<Player, 'name' | 'color'>;
  note?: string;
  right?: ReactNode;
  dim?: boolean;
  big?: boolean;
  paper?: boolean;
}) {
  return (
    <View style={[s.row, { minHeight: 48, opacity: dim ? 0.5 : 1 }]}>
      <Bird color={plume(player.color)} size={38} big={big} />
      <View style={{ flex: 1 }}>
        <T v="strong" color={paper ? C.ink : undefined} numberOfLines={1}>
          {player.name}
        </T>
        {note ? (
          <T v="small" color={paper ? C.inkSoft : undefined}>
            {note}
          </T>
        ) : null}
      </View>
      {right}
    </View>
  );
}

export function Ask({
  open,
  title,
  text,
  yes,
  onYes,
  onNo,
}: {
  open: boolean;
  title: string;
  text: string;
  yes: string;
  onYes: () => void;
  onNo: () => void;
}) {
  const { t } = useT();
  return (
    <Modal visible={open} transparent animationType="fade" onRequestClose={onNo}>
      <View style={s.shade}>
        <View style={s.dialog}>
          <T v="title">{title}</T>
          <T color={C.muted}>{text}</T>
          <Button kind="danger" label={yes} onPress={onYes} />
          <Button kind="text" label={t('cancel')} onPress={onNo} />
        </View>
      </View>
    </Modal>
  );
}

const s = StyleSheet.create({
  show: { fontFamily: F.show, color: C.cream, fontSize: 40, lineHeight: 46 },
  title: { fontFamily: F.show, color: C.cream, fontSize: 26, lineHeight: 32 },
  strong: { fontFamily: F.strong, color: C.cream, fontSize: 16, lineHeight: 22 },
  body: { fontFamily: F.body, color: C.cream, fontSize: 16, lineHeight: 23 },
  small: { fontFamily: F.body, color: C.muted, fontSize: 14, lineHeight: 19 },
  screen: { flex: 1, backgroundColor: C.bg },
  column: { flex: 1, width: '100%', maxWidth: 520, alignSelf: 'center' },
  header: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 10, minHeight: 56 },
  content: { padding: 20, gap: 24, paddingBottom: 32, flexGrow: 1 },
  footer: { paddingHorizontal: 20, paddingTop: 10, paddingBottom: 14, gap: 8 },
  button: {
    minHeight: 54,
    borderRadius: 14,
    paddingHorizontal: 18,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  icon: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  ticket: { backgroundColor: C.cream, borderRadius: 18, overflow: 'hidden' },
  ticketTop: { paddingHorizontal: 20, paddingTop: 16, paddingBottom: 6 },
  ticketBody: { padding: 20, gap: 12, flexGrow: 1 },
  tear: { height: 22, justifyContent: 'center' },
  dash: { marginHorizontal: 20, borderTopWidth: 2, borderStyle: 'dashed', borderColor: C.creamDim },
  notch: { position: 'absolute', width: 22, height: 22, borderRadius: 11, backgroundColor: C.bg },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  field: {
    minHeight: 50,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: C.line,
    backgroundColor: C.panel,
    color: C.cream,
    paddingHorizontal: 14,
    fontFamily: F.strong,
    fontSize: 17,
  },
  choice: { flexDirection: 'row', backgroundColor: C.panel, borderRadius: 12, padding: 4, gap: 2 },
  choiceItem: { flex: 1, minHeight: 44, borderRadius: 9, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4 },
  track: { width: 52, height: 30, borderRadius: 15, padding: 3 },
  knob: { width: 24, height: 24, borderRadius: 12, backgroundColor: C.cream },
  shade: { flex: 1, backgroundColor: '#06181ACC', alignItems: 'center', justifyContent: 'center', padding: 24 },
  dialog: { width: '100%', maxWidth: 380, backgroundColor: C.panel, borderRadius: 18, padding: 22, gap: 14 },
});
