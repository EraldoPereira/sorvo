import { useState } from 'react';
import { Alert, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { Field } from '@/components/Field';
import { PrimaryButton } from '@/components/PrimaryButton';
import { Screen } from '@/components/Screen';
import { formatVolume, progress } from '@/domain/hydration';
import { useSorvo } from '@/context/SorvoContext';
import { cardShadow, colors } from '@/theme';

const FAVORITES = [200, 300, 500];

export default function Home() {
  const { settings, entries, totalToday, addWater, removeWater } = useSorvo();
  const status = progress(totalToday, settings.defaultGoalMl);
  const [customOpen, setCustomOpen] = useState(false);
  const [custom, setCustom] = useState('');
  const cappedProgress = Math.min(status.percentage, 100);

  const add = async (volume: number) => {
    if (volume > 2000) {
      Alert.alert('Volume alto', `Deseja registrar ${volume} ml de uma vez?`, [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Registrar', onPress: () => void addWater(volume) },
      ]);
      return;
    }
    await addWater(volume);
  };

  const addCustom = async () => {
    const volume = Number(custom);
    if (!Number.isFinite(volume) || volume <= 0) {
      Alert.alert('Volume inválido', 'Informe uma quantidade maior que zero.');
      return;
    }
    setCustomOpen(false);
    setCustom('');
    await add(volume);
  };

  return (
    <Screen>
      <View style={styles.header}>
        <View><Text style={styles.greeting}>Olá!</Text><Text style={styles.heading}>Como está seu ritmo?</Text></View>
        <View style={styles.logo}><Text style={styles.logoText}>S</Text></View>
      </View>

      <View style={styles.progressCard}>
        <Text style={styles.progressLabel}>{status.completed ? 'META CONCLUÍDA' : 'PROGRESSO DE HOJE'}</Text>
        <View style={styles.amountRow}>
          <Text style={styles.amount}>{formatVolume(totalToday, settings.unit)}</Text>
          <Text style={styles.goal}>de {formatVolume(settings.defaultGoalMl, settings.unit)}</Text>
        </View>
        <View style={styles.track}><View style={[styles.fill, { width: `${cappedProgress}%` }]} /></View>
        <Text style={styles.remaining}>{status.completed ? 'Muito bem — meta atingida!' : `Faltam ${formatVolume(status.remainingMl, settings.unit)}`}</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Registrar um sorvo</Text>
        <View style={styles.favoriteRow}>
          {FAVORITES.map((volume) => (
            <Pressable key={volume} style={({ pressed }) => [styles.favorite, pressed && styles.pressed]} onPress={() => void add(volume)}>
              <Text style={styles.plus}>＋</Text><Text style={styles.favoriteAmount}>{volume}</Text><Text style={styles.favoriteUnit}>ml</Text>
            </Pressable>
          ))}
        </View>
        <Pressable style={styles.customButton} onPress={() => setCustomOpen(true)}><Text style={styles.customText}>Outro volume</Text></Pressable>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Registros de hoje</Text>
        {entries.length === 0 ? <Text style={styles.empty}>Seu primeiro registro aparecerá aqui.</Text> : entries.map((entry) => (
          <View key={entry.id} style={styles.entry}>
            <View><Text style={styles.entryAmount}>{formatVolume(entry.volumeMl, settings.unit)}</Text><Text style={styles.entryTime}>{new Date(entry.consumedAt).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</Text></View>
            <Pressable accessibilityLabel={`Excluir registro de ${entry.volumeMl} ml`} onPress={() => Alert.alert('Excluir registro?', 'O progresso de hoje será atualizado.', [{ text: 'Cancelar', style: 'cancel' }, { text: 'Excluir', style: 'destructive', onPress: () => void removeWater(entry.id) }])}><Text style={styles.delete}>Excluir</Text></Pressable>
          </View>
        ))}
      </View>

      <Modal visible={customOpen} transparent animationType="fade" onRequestClose={() => setCustomOpen(false)}>
        <View style={styles.modalBackdrop}><View style={styles.modalCard}>
          <Text style={styles.modalTitle}>Outro volume</Text>
          <Field label="Quantidade em ml" value={custom} onChangeText={setCustom} keyboardType="number-pad" autoFocus />
          <PrimaryButton title="Registrar" onPress={() => void addCustom()} />
          <Pressable onPress={() => setCustomOpen(false)}><Text style={styles.cancel}>Cancelar</Text></Pressable>
        </View></View>
      </Modal>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  greeting: { color: colors.muted, fontSize: 15 }, heading: { color: colors.ink, fontSize: 25, fontWeight: '900' },
  logo: { width: 44, height: 44, borderRadius: 22, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' }, logoText: { color: colors.white, fontSize: 22, fontWeight: '900' },
  progressCard: { backgroundColor: colors.primaryDark, borderRadius: 24, padding: 22, gap: 12, ...cardShadow },
  progressLabel: { color: '#9BD4D9', fontSize: 12, letterSpacing: 1.4, fontWeight: '900' }, amountRow: { flexDirection: 'row', alignItems: 'baseline', gap: 8 },
  amount: { color: colors.white, fontSize: 34, fontWeight: '900' }, goal: { color: '#B8D9DC', fontSize: 15 },
  track: { height: 10, borderRadius: 5, backgroundColor: '#2C7780', overflow: 'hidden' }, fill: { height: 10, borderRadius: 5, backgroundColor: '#70D6E0' },
  remaining: { color: '#D4EAEC', fontSize: 14, fontWeight: '600' }, section: { gap: 12 }, sectionTitle: { color: colors.ink, fontWeight: '900', fontSize: 18 },
  favoriteRow: { flexDirection: 'row', gap: 10 }, favorite: { flex: 1, backgroundColor: colors.surface, borderRadius: 18, alignItems: 'center', paddingVertical: 16, ...cardShadow },
  pressed: { opacity: 0.7 }, plus: { color: colors.primary, fontWeight: '800', fontSize: 20 }, favoriteAmount: { color: colors.ink, fontWeight: '900', fontSize: 20 }, favoriteUnit: { color: colors.muted, fontSize: 12 },
  customButton: { borderWidth: 1, borderColor: colors.primary, borderRadius: 15, alignItems: 'center', padding: 14 }, customText: { color: colors.primaryDark, fontWeight: '800' },
  empty: { color: colors.muted, backgroundColor: colors.surface, borderRadius: 16, padding: 18 }, entry: { backgroundColor: colors.surface, borderRadius: 16, padding: 16, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderWidth: 1, borderColor: colors.border },
  entryAmount: { color: colors.ink, fontSize: 17, fontWeight: '800' }, entryTime: { color: colors.muted, marginTop: 3 }, delete: { color: colors.danger, fontWeight: '700', padding: 8 },
  modalBackdrop: { flex: 1, backgroundColor: '#0008', justifyContent: 'center', padding: 24 }, modalCard: { backgroundColor: colors.surface, borderRadius: 22, padding: 20, gap: 18 }, modalTitle: { color: colors.ink, fontWeight: '900', fontSize: 22 }, cancel: { textAlign: 'center', color: colors.muted, fontWeight: '700', padding: 8 },
});
