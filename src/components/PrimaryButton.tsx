import { Pressable, PressableProps, StyleSheet, Text } from 'react-native';
import { colors } from '@/theme';

export function PrimaryButton({ title, disabled, ...props }: PressableProps & { title: string }) {
  return (
    <Pressable disabled={disabled} style={({ pressed }) => [styles.button, pressed && styles.pressed, disabled && styles.disabled]} {...props}>
      <Text style={styles.text}>{title}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: { minHeight: 54, borderRadius: 16, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 20 },
  pressed: { opacity: 0.82 },
  disabled: { opacity: 0.45 },
  text: { color: colors.white, fontWeight: '800', fontSize: 16 },
});
