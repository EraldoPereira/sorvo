import { StyleSheet, Text, View } from 'react-native';
import { Screen } from '@/components/Screen';
import { formatVolume } from '@/domain/hydration';
import { useSorvo } from '@/context/SorvoContext';
import { cardShadow, colors } from '@/theme';

function dayLabel(key: string) {
  const [year, month, day] = key.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  return date.toLocaleDateString('pt-BR', { weekday: 'short', day: '2-digit' }).replace('.', '');
}

export default function History() {
  const { week, settings } = useSorvo();
  const completed = week.filter((day) => day.totalMl >= day.goalMl).length;
  const average = week.length ? Math.round(week.reduce((sum, day) => sum + day.totalMl, 0) / week.length) : 0;

  return (
    <Screen>
      <View><Text style={styles.eyebrow}>ÚLTIMOS 7 DIAS</Text><Text style={styles.title}>Seu histórico</Text></View>
      <View style={styles.summaryRow}>
        <View style={styles.summary}><Text style={styles.summaryValue}>{completed}</Text><Text style={styles.summaryLabel}>metas atingidas</Text></View>
        <View style={styles.summary}><Text style={styles.summaryValue}>{formatVolume(average, settings.unit)}</Text><Text style={styles.summaryLabel}>média diária</Text></View>
      </View>
      <View style={styles.card}>
        {week.map((day) => {
          const ratio = Math.min(100, day.goalMl ? (day.totalMl / day.goalMl) * 100 : 0);
          return (
            <View key={day.localDate} style={styles.day}>
              <View style={styles.dayHeader}><Text style={styles.dayName}>{dayLabel(day.localDate)}</Text><Text style={styles.dayAmount}>{formatVolume(day.totalMl, settings.unit)}</Text></View>
              <View style={styles.track}><View style={[styles.fill, day.totalMl >= day.goalMl && styles.fillComplete, { width: `${ratio}%` }]} /></View>
              <Text style={styles.goal}>Meta: {formatVolume(day.goalMl, settings.unit)}</Text>
            </View>
          );
        })}
      </View>
      <Text style={styles.note}>Dias sem registros são exibidos como 0 ml. Sua meta fica salva separadamente para cada dia.</Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  eyebrow: { color: colors.primary, fontWeight: '900', letterSpacing: 1.4, fontSize: 12, marginTop: 6 },
  title: { color: colors.ink, fontWeight: '900', fontSize: 30, marginTop: 4 },
  summaryRow: { flexDirection: 'row', gap: 12 }, summary: { flex: 1, backgroundColor: colors.primaryDark, borderRadius: 20, padding: 18, gap: 5 },
  summaryValue: { color: colors.white, fontSize: 25, fontWeight: '900' }, summaryLabel: { color: '#C5E1E3', fontSize: 13 },
  card: { backgroundColor: colors.surface, borderRadius: 22, padding: 18, gap: 20, ...cardShadow },
  day: { gap: 7 }, dayHeader: { flexDirection: 'row', justifyContent: 'space-between' }, dayName: { color: colors.ink, fontWeight: '800', textTransform: 'capitalize' }, dayAmount: { color: colors.ink, fontWeight: '700' },
  track: { height: 9, backgroundColor: colors.primarySoft, borderRadius: 5, overflow: 'hidden' }, fill: { height: 9, backgroundColor: '#65BEC7', borderRadius: 5 }, fillComplete: { backgroundColor: colors.primary }, goal: { color: colors.muted, fontSize: 12 },
  note: { color: colors.muted, lineHeight: 19, fontSize: 13 },
});
