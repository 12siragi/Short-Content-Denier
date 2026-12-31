import type { ReactNode } from 'react';
import { Pressable, ScrollView, Switch, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export const c = { bg: '#EEF0F4', ink: '#16181D', muted: '#555B66', blue: '#2F4BD8', line: '#8A909C', white: '#FFFFFF' };

export const Screen = ({ children }: { children: ReactNode }) => (
  <SafeAreaView style={{ flex: 1, backgroundColor: c.bg }}>
    <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ flexGrow: 1, padding: 24, gap: 16 }}>
      {children}
    </ScrollView>
  </SafeAreaView>
);
export const Spacer = () => <View style={{ flex: 1 }} />;
export const Note = ({ children }: { children: ReactNode }) => (
  <Text style={{ fontSize: 15, lineHeight: 22, color: c.muted }}>{children}</Text>
);
export const Heading = ({ title, sub }: { title: string; sub: string }) => (
  <>
    <Text style={{ fontSize: 28, fontWeight: '700', color: c.ink }}>{title}</Text>
    <Note>{sub}</Note>
  </>
);

export const Card = ({ title, sub, right, onPress }: { title: string; sub: string; right?: ReactNode; onPress?: () => void }) => (
  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: c.white, borderRadius: 16, padding: 16 }}>
    <Pressable style={{ flex: 1, gap: 4 }} onPress={onPress} disabled={!onPress}>
      <Text style={{ fontSize: 16, fontWeight: '600', color: c.ink }}>{title}</Text>
      <Text style={{ fontSize: 13, color: c.muted }}>{sub}</Text>
    </Pressable>
    {right}
  </View>
);

export const Toggle = (p: { label: string; value: boolean; disabled?: boolean; onChange: (v: boolean) => void }) => (
  <Switch accessibilityLabel={p.label} value={p.value} disabled={p.disabled} onValueChange={p.onChange}
    trackColor={{ false: c.line, true: c.blue }} thumbColor={c.white} />
);

export const Button = ({ title, onPress, outline, disabled }: { title: string; onPress: () => void; outline?: boolean; disabled?: boolean }) => (
  <Pressable accessibilityRole="button" onPress={onPress} disabled={disabled}
    style={{ height: 52, borderRadius: 14, alignItems: 'center', justifyContent: 'center', opacity: disabled ? 0.5 : 1,
      backgroundColor: outline ? 'transparent' : c.blue, borderWidth: outline ? 1 : 0, borderColor: c.line }}>
    <Text style={{ fontSize: 16, fontWeight: '600', color: outline ? c.ink : c.white }}>{title}</Text>
  </Pressable>
);

export const Field = ({ label, value, onChange, secure }: { label: string; value: string; onChange: (v: string) => void; secure?: boolean }) => (
  <View style={{ gap: 8 }}>
    <Text style={{ fontSize: 14, fontWeight: '600', color: c.ink }}>{label}</Text>
    <TextInput accessibilityLabel={label} value={value} onChangeText={onChange} secureTextEntry={secure}
      autoCapitalize="none" autoCorrect={false}
      style={{ height: 52, borderWidth: 1, borderColor: c.line, borderRadius: 14, paddingHorizontal: 16, fontSize: 16, color: c.ink, backgroundColor: c.white }} />
  </View>
);
