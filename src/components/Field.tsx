import { Text, TextInput, TextInputProps, View, StyleSheet } from 'react-native';
import { colors } from '@/theme';

export function Field({ label, ...props }: TextInputProps & { label: string }) {
  return (
    <View style={styles.group}>
      <Text style={styles.label}>{label}</Text>
      <TextInput placeholderTextColor={colors.muted} style={styles.input} {...props} />
    </View>
  );
}

const styles = StyleSheet.create({
  group: { gap: 7 },
  label: { color: colors.ink, fontWeight: '700', fontSize: 14 },
  input: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: 14, paddingHorizontal: 15, height: 52, color: colors.ink, fontSize: 16 },
});
