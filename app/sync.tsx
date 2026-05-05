import { useMemo, useState } from 'react';
import { Alert, Pressable, StyleSheet, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';
import { collection, getDocs, limit, query, where } from 'firebase/firestore';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { firestore } from '@/lib/firebase';
import type { UserDoc } from '@/lib/types';
import { useSession } from '@/state/session';

export default function SyncScreen() {
  const router = useRouter();
  const authUser = useSession((s) => s.authUser);
  const userDoc = useSession((s) => s.userDoc);
  const flushToCloud = useSession((s) => s.flushToCloud);

  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);

  const normalized = useMemo(() => code.trim().toUpperCase(), [code]);

  async function onSync() {
    if (!authUser) return;
    if (normalized.length < 6) {
      Alert.alert('Код слишком короткий', 'Введи код (8 символов).');
      return;
    }
    setLoading(true);
    try {
      const q = query(collection(firestore, 'users'), where('syncCode', '==', normalized), limit(1));
      const snap = await getDocs(q);
      if (snap.empty) {
        Alert.alert('Не найдено', 'Проверь код и попробуй снова.');
        return;
      }
      const remote = snap.docs[0]!.data() as UserDoc;

      // Copy progress into the current user doc (simple prototype sync).
      const session = useSession.getState();
      if (!session.userDoc) return;
      const keepSyncCode = session.userDoc.syncCode;
      useSession.setState({
        userDoc: {
          ...session.userDoc,
          displayName: remote.displayName,
          avatarId: remote.avatarId,
          cash: remote.cash,
          gems: remote.gems,
          businesses: remote.businesses,
          workers: remote.workers,
          booster: remote.booster,
          tutorialDone: remote.tutorialDone,
          score: remote.score,
          syncCode: keepSyncCode,
        },
      });
      await flushToCloud();

      Alert.alert('Готово', 'Прогресс скопирован на это устройство.');
      router.replace('/(tabs)/game');
    } catch (e) {
      Alert.alert('Ошибка', e instanceof Error ? e.message : 'Не удалось синхронизировать');
    } finally {
      setLoading(false);
    }
  }

  return (
    <ThemedView style={styles.container}>
      <ThemedText type="title">Вход по коду</ThemedText>
      <ThemedText style={{ opacity: 0.7 }}>
        Если у тебя есть код с другого устройства, введи его, чтобы скопировать прогресс.
      </ThemedText>

      <View style={{ height: 14 }} />

      {userDoc?.syncCode ? (
        <ThemedText style={{ opacity: 0.8 }}>
          Твой код (покажи на другом устройстве): <ThemedText type="defaultSemiBold">{userDoc.syncCode}</ThemedText>
        </ThemedText>
      ) : null}

      <View style={{ height: 14 }} />

      <TextInput
        value={code}
        onChangeText={setCode}
        placeholder="Введи код (например: 8H3K9Q2A)"
        autoCapitalize="characters"
        autoCorrect={false}
        style={styles.input}
      />

      <View style={{ flex: 1 }} />

      <Pressable onPress={onSync} disabled={loading} style={[styles.button, loading && styles.buttonDisabled]}>
        <ThemedText type="defaultSemiBold" style={{ color: '#fff' }}>
          {loading ? 'Ищу…' : 'Синхронизировать'}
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
  input: {
    borderWidth: 1,
    borderColor: 'rgba(120,120,120,0.35)',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 12,
    fontSize: 16,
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

