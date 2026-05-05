import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { collection, getDocs, limit, orderBy, query } from 'firebase/firestore';

import { useRequireUserSetup } from '@/components/require-user-setup';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { firestore } from '@/lib/firebase';
import type { UserDoc } from '@/lib/types';

export default function LeaderboardScreen() {
  useRequireUserSetup();

  const [loading, setLoading] = useState(true);
  const [rows, setRows] = useState<UserDoc[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      setError(null);
      try {
        const q = query(collection(firestore, 'users'), orderBy('score', 'desc'), limit(50));
        const snap = await getDocs(q);
        if (cancelled) return;
        setRows(snap.docs.map((d) => d.data() as UserDoc));
      } catch (e) {
        if (cancelled) return;
        setError(e instanceof Error ? e.message : 'Ошибка загрузки');
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <ThemedView style={styles.container}>
      <ThemedText type="title">Топ игроков</ThemedText>
      {loading ? <ThemedText style={{ opacity: 0.7 }}>Загрузка…</ThemedText> : null}
      {error ? <ThemedText style={{ color: '#ff4d4f' }}>{error}</ThemedText> : null}

      <ScrollView contentContainerStyle={{ paddingBottom: 24 }}>
        <View style={{ height: 10 }} />
        {rows.map((u, idx) => (
          <View key={u.uid} style={styles.row}>
            <ThemedText type="defaultSemiBold" style={{ width: 38 }}>
              {idx + 1}
            </ThemedText>
            <View style={{ flex: 1 }}>
              <ThemedText type="defaultSemiBold">{u.displayName || 'Без ника'}</ThemedText>
              <ThemedText style={{ opacity: 0.7 }}>
                Score: {Math.floor(u.score)} • Cash: {Math.floor(u.cash)} • Gems: {Math.floor(u.gems)}
              </ThemedText>
            </View>
          </View>
        ))}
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
  row: {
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

