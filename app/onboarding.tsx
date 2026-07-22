import { useMemo, useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Screen } from '@/components/Screen';
import { Field } from '@/components/Field';
import { PrimaryButton } from '@/components/PrimaryButton';
import { calculateSuggestedGoal, Sex } from '@/domain/hydration';
import { useSorvo } from '@/context/SorvoContext';
import { cardShadow, colors } from '@/theme';

const SEX_OPTIONS: Array<{ value: Sex; label: string }> = [
  { value: 'woman', label: 'Mulher' },
  { value: 'man', label: 'Homem' },
  { value: 'prefer_not_to_say', label: 'Prefiro não informar' },
];

export default function Onboarding() {
  const { settings, updateSettings } = useSorvo();
  const [weight, setWeight] = useState(settings.weightKg?.toString() ?? '');
  const [sex, setSex] = useState<Sex | null>(settings.sex);
  const [goal, setGoal] = useState(settings.defaultGoalMl.toString());
  const [saving, setSaving] = useState(false);

  const suggestion = useMemo(() => {
    const parsed = Number(weight.replace(',', '.'));
    if (!Number.isFinite(parsed) || parsed < 30 || parsed > 250) return null;
    return calculateSuggestedGoal(parsed, sex);
  }, [weight, sex]);

  const continueToApp = async () => {
    const parsedGoal = Number(goal);
    const parsedWeight = weight ? Number(weight.replace(',', '.')) : null;
    if (!Number.isFinite(parsedGoal) || parsedGoal < 500 || parsedGoal > 6000) {
      Alert.alert('Revise sua meta', 'Informe um valor entre 500 e 6.000 ml.');
      return;
    }
    if (parsedWeight !== null && (!Number.isFinite(parsedWeight) || parsedWeight < 30 || parsedWeight > 250)) {
      Alert.alert('Revise seu peso', 'Informe um valor entre 30 e 250 kg ou deixe o campo vazio.');
      return;
    }
    setSaving(true);
    await updateSettings({ ...settings, weightKg: parsedWeight, sex, defaultGoalMl: parsedGoal, onboardingCompleted: true });
    router.replace('/(tabs)');
  };

  return (
    <Screen>
      <View style={styles.brand}><Text style={styles.drop}>S</Text><Text style={styles.brandName}>Sorvo</Text></View>
      <View style={styles.hero}>
        <Text style={styles.eyebrow}>SEU RITMO, SUA META</Text>
        <Text style={styles.title}>Hidratação simples para todos os dias.</Text>
        <Text style={styles.subtitle}>Defina uma meta inicial. Você poderá alterar tudo depois.</Text>
      </View>

      <View style={styles.card}>
        <Field label="Peso em kg (opcional)" value={weight} onChangeText={setWeight} keyboardType="decimal-pad" placeholder="Ex.: 70" />
        <View style={styles.group}>
          <Text style={styles.label}>Sexo (opcional)</Text>
          <View style={styles.choices}>
            {SEX_OPTIONS.map((option) => (
              <Pressable key={option.value} onPress={() => setSex(option.value)} style={[styles.choice, sex === option.value && styles.choiceSelected]}>
                <Text style={[styles.choiceText, sex === option.value && styles.choiceTextSelected]}>{option.label}</Text>
              </Pressable>
            ))}
          </View>
        </View>
        {suggestion !== null && (
          <Pressable style={styles.suggestion} onPress={() => setGoal(suggestion.toString())}>
            <Text style={styles.suggestionText}>Sugestão: {suggestion.toLocaleString('pt-BR')} ml</Text>
            <Text style={styles.suggestionAction}>Usar</Text>
          </Pressable>
        )}
        <Field label="Meta diária em ml" value={goal} onChangeText={setGoal} keyboardType="number-pad" />
        <Text style={styles.note}>A sugestão é uma estimativa de bem-estar, não uma recomendação médica.</Text>
      </View>
      <PrimaryButton title={saving ? 'Salvando…' : 'Começar'} disabled={saving} onPress={() => void continueToApp()} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  brand: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 6 },
  drop: { width: 38, height: 38, borderRadius: 19, textAlign: 'center', lineHeight: 38, overflow: 'hidden', backgroundColor: colors.primary, color: colors.white, fontSize: 20, fontWeight: '900' },
  brandName: { color: colors.ink, fontSize: 22, fontWeight: '900' },
  hero: { gap: 9, marginVertical: 10 },
  eyebrow: { color: colors.primary, fontWeight: '900', letterSpacing: 1.5, fontSize: 12 },
  title: { color: colors.ink, fontWeight: '900', fontSize: 34, lineHeight: 39 },
  subtitle: { color: colors.muted, fontSize: 16, lineHeight: 23 },
  card: { backgroundColor: colors.surface, borderRadius: 22, padding: 18, gap: 18, ...cardShadow },
  group: { gap: 8 },
  label: { color: colors.ink, fontWeight: '700', fontSize: 14 },
  choices: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  choice: { borderWidth: 1, borderColor: colors.border, borderRadius: 20, paddingHorizontal: 13, paddingVertical: 10 },
  choiceSelected: { backgroundColor: colors.primarySoft, borderColor: colors.primary },
  choiceText: { color: colors.muted, fontWeight: '600' },
  choiceTextSelected: { color: colors.primaryDark },
  suggestion: { flexDirection: 'row', justifyContent: 'space-between', borderRadius: 14, backgroundColor: colors.primarySoft, padding: 14 },
  suggestionText: { color: colors.primaryDark, fontWeight: '700' },
  suggestionAction: { color: colors.primary, fontWeight: '900' },
  note: { color: colors.muted, fontSize: 12, lineHeight: 17 },
});
