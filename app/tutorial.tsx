import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { useSession } from '@/state/session';

const STEPS = [
  {
    title: '1) Клик по карте',
    body: 'Нажимай на банковскую карту — получаешь фан-деньги.',
  },
  {
    title: '2) Купи бизнес',
    body: 'Покупай бизнесы, чтобы получать пассивный доход каждую секунду.',
  },
  {
    title: '3) Нанимай людей',
    body: 'Люди усиливают доход твоих бизнесов.',
  },
  {
    title: '4) Карты-бустеры',
    body: 'Покупай карты за кристаллы или получай кристаллы за рекламу.',
  },
] as const;

export default function TutorialScreen() {
  const router = useRouter();
  const userDoc = useSession((s) => s.userDoc);
  const markTutorialDone = useSession((s) => s.markTutorialDone);

  const [step, setStep] = useState(0);
  const [saving, setSaving] = useState(false);

  const profileMissing = useMemo(() => !userDoc?.displayName, [userDoc]);
  const isLast = step >= STEPS.length - 1;

  async function onNext() {
    if (!isLast) {
      setStep((s) => Math.min(STEPS.length - 1, s + 1));
      return;
    }
    setSaving(true);
    try {
      await markTutorialDone();
      router.replace('/(tabs)/game');
    } finally {
      setSaving(false);
    }
  }

  if (profileMissing) {
    router.replace('/profile');
    return null;
  }

  const current = STEPS[step];

  return (
    <ThemedView style={styles.container}>
      <ThemedText type="title">Обучение</ThemedText>
      <ThemedText style={{ opacity: 0.7 }}>
        {step + 1}/{STEPS.length}
      </ThemedText>

      <View style={{ height: 16 }} />

      <ThemedView style={styles.card}>
        <ThemedText type="subtitle">{current.title}</ThemedText>
        <View style={{ height: 10 }} />
        <ThemedText>{current.body}</ThemedText>
      </ThemedView>

      <View style={{ flex: 1 }} />

      <Pressable onPress={onNext} disabled={saving} style={[styles.button, saving && styles.buttonDisabled]}>
        <ThemedText type="defaultSemiBold" style={{ color: '#fff' }}>
          {saving ? 'Сохраняю…' : isLast ? 'В игру' : 'Дальше'}
        </ThemedText>
      </Pressable>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    gap: 8,
  },
  card: {
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(120,120,120,0.25)',
  },
  button: {
    backgroundColor: '#0a7ea4',
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
  },
  buttonDisabled: {
    opacity: 0.6,
  },
});

