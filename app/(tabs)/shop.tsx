import { ScrollView, StyleSheet, View, Pressable } from 'react-native';

import { useRequireUserSetup } from '@/components/require-user-setup';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { BUSINESSES, businessPrice, workerPrice } from '@/lib/game-balance';
import type { BusinessId } from '@/lib/types';
import { useSession } from '@/state/session';

function SectionTitle({ children }: { children: string }) {
  return (
    <ThemedText type="subtitle" style={{ marginTop: 16 }}>
      {children}
    </ThemedText>
  );
}

function Card({
  title,
  subtitle,
  right,
  onPress,
  disabled,
}: {
  title: string;
  subtitle: string;
  right: string;
  onPress: () => void;
  disabled?: boolean;
}) {
  return (
    <Pressable onPress={onPress} disabled={disabled} style={[styles.card, disabled && { opacity: 0.5 }]}>
      <View style={{ flex: 1, gap: 4 }}>
        <ThemedText type="defaultSemiBold">{title}</ThemedText>
        <ThemedText style={{ opacity: 0.7 }}>{subtitle}</ThemedText>
      </View>
      <ThemedText type="defaultSemiBold">{right}</ThemedText>
    </Pressable>
  );
}

export default function ShopScreen() {
  useRequireUserSetup();

  const userDoc = useSession((s) => s.userDoc);
  const buyBusinessLocal = useSession((s) => s.buyBusinessLocal);
  const hireWorkerLocal = useSession((s) => s.hireWorkerLocal);

  if (!userDoc) return null;

  const cash = userDoc.cash;

  return (
    <ThemedView style={styles.container}>
      <ThemedText type="title">Магазин</ThemedText>
      <ThemedText style={{ opacity: 0.7 }}>Cash: {Math.floor(cash)}</ThemedText>

      <ScrollView contentContainerStyle={{ paddingBottom: 24 }}>
        <SectionTitle>Бизнесы</SectionTitle>
        {Object.values(BUSINESSES).map((b) => {
          const owned = userDoc.businesses[b.id] ?? 0;
          const price = businessPrice(b.id as BusinessId, owned);
          const disabled = cash < price;
          return (
            <Card
              key={b.id}
              title={`${b.title} (x${owned})`}
              subtitle={`Доход: +${b.baseIncomePerSec}/сек за 1 шт`}
              right={`${price} cash`}
              disabled={disabled}
              onPress={() => buyBusinessLocal(b.id as BusinessId, price)}
            />
          );
        })}

        <SectionTitle>Люди</SectionTitle>
        {Object.values(BUSINESSES).map((b) => {
          const ownedBiz = userDoc.businesses[b.id] ?? 0;
          const ownedWorkers = userDoc.workers[b.id] ?? 0;
          const price = workerPrice(b.id as BusinessId, ownedWorkers);
          const disabled = ownedBiz <= 0 || cash < price;
          const hint =
            ownedBiz <= 0
              ? 'Сначала купи бизнес этого типа'
              : `Усиление: +${Math.round(b.workerIncomeBoost * 100)}% к доходу этого типа`;
          return (
            <Card
              key={b.id}
              title={`${b.title}: сотрудник (x${ownedWorkers})`}
              subtitle={hint}
              right={`${price} cash`}
              disabled={disabled}
              onPress={() => hireWorkerLocal(b.id as BusinessId, price)}
            />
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
});

