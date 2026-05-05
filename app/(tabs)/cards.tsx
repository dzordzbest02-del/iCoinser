import { ScrollView, StyleSheet, View, Pressable, Alert } from 'react-native';

import { useRequireUserSetup } from '@/components/require-user-setup';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { BOOSTERS } from '@/lib/game-balance';
import type { BoosterId } from '@/lib/types';
import { useSession } from '@/state/session';

export default function CardsScreen() {
  useRequireUserSetup();

  const userDoc = useSession((s) => s.userDoc);
  const addGemsLocal = useSession((s) => s.addGemsLocal);
  const setBoosterLocal = useSession((s) => s.setBoosterLocal);
  const flushToCloud = useSession((s) => s.flushToCloud);

  if (!userDoc) return null;

  const gems = userDoc.gems;
  const active = userDoc.booster;

  function watchAd() {
    // Placeholder: real rewarded ads require a dev build (react-native-google-mobile-ads).
    addGemsLocal(10);
    flushToCloud();
    Alert.alert('Награда', '+10 gems за “рекламу” (пока тестовый режим).');
  }

  function buyAndEquip(id: BoosterId) {
    const booster = BOOSTERS[id];
    if (id === 'none') {
      setBoosterLocal('none');
      flushToCloud();
      return;
    }
    if (gems < booster.priceGems) {
      Alert.alert('Не хватает gems', `Нужно ${booster.priceGems}, у тебя ${Math.floor(gems)}.`);
      return;
    }
    addGemsLocal(-booster.priceGems);
    setBoosterLocal(id);
    flushToCloud();
  }

  return (
    <ThemedView style={styles.container}>
      <ThemedText type="title">Карты</ThemedText>
      <ThemedText style={{ opacity: 0.7 }}>Gems: {Math.floor(gems)}</ThemedText>

      <View style={{ height: 10 }} />

      <Pressable onPress={watchAd} style={styles.adButton}>
        <ThemedText type="defaultSemiBold" style={{ color: '#fff' }}>
          Смотреть рекламу → +10 gems
        </ThemedText>
      </Pressable>

      <ScrollView contentContainerStyle={{ paddingBottom: 24 }}>
        <View style={{ height: 14 }} />
        {Object.values(BOOSTERS).map((b) => {
          const isActive = b.id === active;
          const right =
            b.id === 'none' ? (isActive ? 'Активна' : 'Выбрать') : isActive ? 'Активна' : `${b.priceGems} gems`;
          return (
            <Pressable
              key={b.id}
              onPress={() => buyAndEquip(b.id)}
              style={[styles.card, isActive && styles.cardActive]}>
              <View style={{ flex: 1, gap: 4 }}>
                <ThemedText type="defaultSemiBold">{b.title}</ThemedText>
                <ThemedText style={{ opacity: 0.7 }}>{b.description}</ThemedText>
              </View>
              <ThemedText type="defaultSemiBold">{right}</ThemedText>
            </Pressable>
          );
        })}
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    gap: 6,
  },
  adButton: {
    backgroundColor: '#16a34a',
    paddingVertical: 12,
    borderRadius: 14,
    alignItems: 'center',
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(120,120,120,0.25)',
    marginTop: 10,
  },
  cardActive: {
    borderColor: '#0a7ea4',
    borderWidth: 2,
  },
});

