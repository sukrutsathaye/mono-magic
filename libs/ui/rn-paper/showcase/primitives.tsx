import type { ReactNode } from 'react';
import { Text, View } from 'react-native';
import { useMagicPaperColors } from '../src';

export function Caption({ children }: { children: ReactNode }) {
  const { colors } = useMagicPaperColors();
  return <Text style={{ color: colors.onSurfaceVariant, fontSize: 12, lineHeight: 18, marginTop: 6 }}>{children}</Text>;
}

export function Card({ children }: { children: ReactNode }) {
  const { colors, theme } = useMagicPaperColors();
  return <View style={{ padding: 16, borderWidth: 1, borderColor: colors.outlineVariant, borderRadius: theme.roundness * 2, backgroundColor: colors.surface, gap: 8, minWidth: 0 }}>{children}</View>;
}

export function Section({ title, description, children }: { title: string; description?: string; children: ReactNode }) {
  const { colors } = useMagicPaperColors();
  return <View style={{ marginBottom: 36 }}><Text style={{ fontSize: 24, lineHeight: 30, fontWeight: '700', color: colors.onSurface }}>{title}</Text>{description ? <Caption>{description}</Caption> : null}<View style={{ marginTop: 16 }}>{children}</View></View>;
}

export function PageHeader({ eyebrow, title, description }: { eyebrow: string; title: string; description: string }) {
  const { colors } = useMagicPaperColors();
  return <View style={{ marginBottom: 32, gap: 8 }}><Text style={{ color: colors.primary, fontSize: 11, fontWeight: '700', letterSpacing: 1.4 }}>{eyebrow}</Text><Text style={{ color: colors.onSurface, fontSize: 36, lineHeight: 42, fontWeight: '700', letterSpacing: -0.8 }}>{title}</Text><Text style={{ color: colors.onSurfaceVariant, fontSize: 16, lineHeight: 25, maxWidth: 760 }}>{description}</Text></View>;
}
