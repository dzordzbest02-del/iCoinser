import { useEffect, useMemo, useRef } from 'react';
import { AppState, Pressable, StyleSheet, View } from 'react-native';

import { useRequireUserSetup } from '@/components/require-user-setup';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { BOOSTERS } from '@/lib/game-balance';
import { computeIncomePerSec } from '@/lib/income';
import { useSession } from '@/state/session';

export default function GameScreen() {
  useRequireUserSetup();

  const userDoc = useSession((s) => s.userDoc);
  const addCashLocal = useSession((s) => s.addCashLocal);
  const flushToCloud = useSession((s) => s.flushToCloud);

  const incomePerSec = useMemo(() => {
    if (!userDoc) return 0;
    return computeIncomePerSec(userDoc);
  }, [userDoc]);

  const lastFlushAt = useRef<number>(0);

  useEffect(() => {
    const interval = setInterval(() => {
      if (!userDoc) return;
      if (incomePerSec > 0) addCashLocal(incomePerSec);

      const now = Date.now();
      if (now - lastFlushAt.current > 5000) {
        lastFlushAt.current = now;
        flushToCloud();
      }
    }, 1000);

    const sub = AppState.addEventListener('change', (state) => {
      if (state !== 'active') flushToCloud();
    });

    return () => {
      clearInterval(interval);
      sub.remove();
      flushToCloud();
    };
  }, [addCashLocal, flushToCloud, incomePerSec, userDoc]);

  if (!userDoc) return null;
  const booster = BOOSTERS[userDoc.booster];

  const clickGain = 1 * booster.clickMultiplier;

  return (
    <ThemedView style={styles.container}>
      <View style={styles.header}>
        <View>
          <ThemedText type="subtitle">Cash: {Math.floor(userDoc.cash)}</ThemedText>
          <ThemedText style={{ opacity: 0.7 }}>Gems: {Math.floor(userDoc.gems)}</ThemedText>
        </View>
        <View style={{ alignItems: 'flex-end' }}>
          <ThemedText style={{ opacity: 0.75 }}>Доход/сек: {incomePerSec.toFixed(2)}</ThemedText>
          <ThemedText style={{ opacity: 0.75 }}>Буст: {booster.title}</ThemedText>
        </View>
      </View>

      <View style={{ flex: 1 }} />

      <Pressable
        onPress={() => addCashLocal(clickGain)}
        style={({ pressed }) => [styles.card, pressed && { transform: [{ scale: 0.98 }] }]}>
        <ThemedText type="subtitle" style={{ color: '#fff' }}>
          Нажми карту
        </ThemedText>
        <ThemedText style={{ color: 'rgba(255,255,255,0.85)' }}>+{clickGain} cash</ThemedText>
      </Pressable>

      <View style={{ height: 14 }} />
      <ThemedText style={{ opacity: 0.7 }}>
        Совет: купи бизнес в “Магазин”, чтобы пошёл пассивный доход.
      </ThemedText>

      <View style={{ height: 8 }} />
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  card: {
    height: 170,
    borderRadius: 22,
    backgroundColor: '#111827',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
});

