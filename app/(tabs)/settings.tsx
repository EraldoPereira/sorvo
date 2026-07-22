import { useEffect, useState } from 'react';
import { Alert, Pressable, StyleSheet, Switch, Text, View } from 'react-native';
import { Field } from '@/components/Field';
import { PrimaryButton } from '@/components/PrimaryButton';
import { Screen } from '@/components/Screen';
import { calculateSuggestedGoal, minuteToTime, Sex, timeToMinute } from '@/domain/hydration';
import { useSorvo } from '@/context/SorvoContext';
import { requestNotificationPermission } from '@/infrastructure/notifications';
import { cardShadow, colors } from '@/theme';

const SEX_OPTIONS: Array<{ value: Sex; label: string }> = [
  { value: 'woman', label: 'Mulher' }, { value: 'man', label: 'Homem' }, { value: 'prefer_not_to_say', label: 'Não informar' },
];

export default function SettingsScreen() {
  const { settings, updateSettings } = useSorvo();
  const [weight, setWeight] = useState(settings.weightKg?.toString() ?? '');
  const [sex, setSex] = useState<Sex | null>(settings.sex);
  const [goal, setGoal] = useState(settings.defaultGoalMl.toString());
  const [start, setStart] = useState(minuteToTime(settings.reminderStartMinute));
  const [end, setEnd] = useState(minuteToTime(settings.reminderEndMinute));
  const [reminders, setReminders] = useState(settings.reminderEnabled);
  const [saving, setSaving] = useState(false);

  useEffect(() => { setReminders(settings.reminderEnabled); }, [settings.reminderEnabled]);

  const toggleReminders = async (enabled: boolean) => {
    if (enabled && !await requestNotificationPermission()) {
      Alert.alert('Notificações desativadas', 'Você ainda pode usar todos os outros recursos do Sorvo.');
      setReminders(false);
      return;
    }
    setReminders(enabled);
  };

  const useSuggestion = () => {
    const parsedWeight = Number(weight.replace(',', '.'));
    try { setGoal(calculateSuggestedGoal(parsedWeight, sex).toString()); }
    catch { Alert.alert('Peso inválido', 'Informe um peso entre 30 e 250 kg.'); }
  };

  const save = async () => {
    const parsedWeight = weight ? Number(weight.replace(',', '.')) : null;
    const parsedGoal = Number(goal);
    const startMinute = timeToMinute(start);
    const endMinute = timeToMinute(end);
    if (parsedWeight !== null && (!Number.isFinite(parsedWeight) || parsedWeight < 30 || parsedWeight > 250)) return Alert.alert('Peso inválido', 'Use um valor entre 30 e 250 kg.');
    if (!Number.isFinite(parsedGoal) || parsedGoal < 500 || parsedGoal > 6000) return Alert.alert('Meta inválida', 'Use um valor entre 500 e 6.000 ml.');
    if (startMinute === null || endMinute === null || startMinute >= endMinute) return Alert.alert('Horários inválidos', 'Use o formato HH:MM e termine depois do início.');
    setSaving(true);
    await updateSettings({ ...settings, weightKg: parsedWeight, sex, defaultGoalMl: parsedGoal, reminderEnabled: reminders, reminderStartMinute: startMinute, reminderEndMinute: endMinute });
    setSaving(false);
    Alert.alert('Tudo certo', 'Suas preferências foram salvas.');
  };

  return (
    <Screen>
      <View><Text style={styles.eyebrow}>PERSONALIZE</Text><Text style={styles.title}>Ajustes</Text></View>
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Meta diária</Text>
        <Field label="Peso em kg (opcional)" value={weight} onChangeText={setWeight} keyboardType="decimal-pad" />
        <View style={styles.group}><Text style={styles.label}>Sexo (opcional)</Text><View style={styles.choices}>{SEX_OPTIONS.map((option) => <Pressable key={option.value} onPress={() => setSex(option.value)} style={[styles.choice, sex === option.value && styles.choiceSelected]}><Text style={[styles.choiceText, sex === option.value && styles.choiceTextSelected]}>{option.label}</Text></Pressable>)}</View></View>
        <Pressable style={styles.suggestion} onPress={useSuggestion}><Text style={styles.suggestionText}>Recalcular sugestão pelo peso</Text></Pressable>
        <Field label="Meta em ml" value={goal} onChangeText={setGoal} keyboardType="number-pad" />
      </View>
      <View style={styles.card}>
        <View style={styles.switchRow}><View style={{ flex: 1 }}><Text style={styles.cardTitle}>Lembretes</Text><Text style={styles.description}>Alertas locais, sem conta ou internet.</Text></View><Switch value={reminders} onValueChange={(value) => void toggleReminders(value)} trackColor={{ true: colors.primary }} /></View>
        <View style={styles.timeRow}><View style={{ flex: 1 }}><Field label="Início" value={start} onChangeText={setStart} keyboardType="numbers-and-punctuation" /></View><View style={{ flex: 1 }}><Field label="Fim" value={end} onChangeText={setEnd} keyboardType="numbers-and-punctuation" /></View></View>
      </View>
      <PrimaryButton title={saving ? 'Salvando…' : 'Salvar ajustes'} disabled={saving} onPress={() => void save()} />
      <Text style={styles.privacy}>Seus dados permanecem somente neste aparelho. O Sorvo não usa conta, anúncios ou analytics.</Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  eyebrow: { color: colors.primary, fontWeight: '900', letterSpacing: 1.4, fontSize: 12, marginTop: 6 }, title: { color: colors.ink, fontWeight: '900', fontSize: 30, marginTop: 4 },
  card: { backgroundColor: colors.surface, borderRadius: 22, padding: 18, gap: 17, ...cardShadow }, cardTitle: { color: colors.ink, fontWeight: '900', fontSize: 18 }, description: { color: colors.muted, marginTop: 4 },
  group: { gap: 8 }, label: { color: colors.ink, fontWeight: '700', fontSize: 14 }, choices: { flexDirection: 'row', flexWrap: 'wrap', gap: 7 }, choice: { borderWidth: 1, borderColor: colors.border, borderRadius: 18, paddingHorizontal: 11, paddingVertical: 9 }, choiceSelected: { backgroundColor: colors.primarySoft, borderColor: colors.primary }, choiceText: { color: colors.muted, fontWeight: '600', fontSize: 13 }, choiceTextSelected: { color: colors.primaryDark },
  suggestion: { borderRadius: 14, backgroundColor: colors.primarySoft, padding: 13, alignItems: 'center' }, suggestionText: { color: colors.primaryDark, fontWeight: '800' }, switchRow: { flexDirection: 'row', alignItems: 'center', gap: 12 }, timeRow: { flexDirection: 'row', gap: 12 }, privacy: { color: colors.muted, textAlign: 'center', fontSize: 12, lineHeight: 18, paddingHorizontal: 14 },
});
