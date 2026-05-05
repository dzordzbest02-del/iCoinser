import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import { useRouter } from 'expo-router';

import { avatarIds, AvatarBubble } from '@/components/avatar';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import type { AvatarId } from '@/lib/types';
import { useSession } from '@/state/session';

export default function ProfileScreen() {
  const router = useRouter();
  const ready = useSession((s) => s.ready);
  const userDoc = useSession((s) => s.userDoc);
  const setProfile = useSession((s) => s.setProfile);

  const initialName = userDoc?.displayName ?? '';
  const initialAvatar = (userDoc?.avatarId ?? 'a1') as AvatarId;

  const [displayName, setDisplayName] = useState(initialName);
  const [avatarId, setAvatarId] = useState<AvatarId>(initialAvatar);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const normalizedName = useMemo(() => displayName.trim(), [displayName]);
  const canSave = ready && !saving && normalizedName.length >= 1 && normalizedName.length <= 16;

  async function onSave() {
    if (!canSave) return;
    setSaving(true);
    setError(null);
    try {
      await setProfile({ displayName: normalizedName, avatarId });
      router.replace('/tutorial');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Ошибка сохранения');
    } finally {
      setSaving(false);
    }
  }

  return (
    <ThemedView style={styles.container}>
      <ThemedText type="title">Профиль</ThemedText>
      <ThemedText style={{ opacity: 0.8 }}>
        Ник до 16 символов. Аватар — выбирай любой.
      </ThemedText>

      <View style={{ height: 16 }} />

      <ThemedText type="subtitle">Ник</ThemedText>
      <TextInput
        value={displayName}
        onChangeText={(t) => {
          setDisplayName(t.slice(0, 16));
          if (error) setError(null);
        }}
        placeholder="Например: Fadee"
        autoCapitalize="none"
        autoCorrect={false}
        style={styles.input}
        maxLength={16}
      />
      <ThemedText style={{ opacity: 0.7 }}>{normalizedName.length}/16</ThemedText>

      <View style={{ height: 16 }} />

      <Pressable onPress={() => router.push('/sync')} style={styles.linkButton}>
        <ThemedText type="link">У меня уже есть код (войти с другого устройства)</ThemedText>
      </Pressable>

      <View style={{ height: 4 }} />

      <ThemedText type="subtitle">Аватар</ThemedText>
      <View style={styles.avatarRow}>
        {avatarIds().map((id) => {
          const selected = id === avatarId;
          return (
            <Pressable
              key={id}
              onPress={() => setAvatarId(id)}
              style={[styles.avatarChoice, selected ? styles.avatarChoiceSelected : null]}>
              <AvatarBubble avatarId={id} size={44} />
            </Pressable>
          );
        })}
      </View>

      {error ? (
        <>
          <View style={{ height: 12 }} />
          <ThemedText style={{ color: '#ff4d4f' }}>{error}</ThemedText>
        </>
      ) : null}

      <View style={{ flex: 1 }} />

      <Pressable onPress={onSave} disabled={!canSave} style={[styles.button, !canSave && styles.buttonDisabled]}>
        <ThemedText type="defaultSemiBold" style={{ color: '#fff' }}>
          {saving ? 'Сохраняю…' : 'Продолжить'}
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
  avatarRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginTop: 8,
  },
  avatarChoice: {
    borderRadius: 14,
    padding: 6,
    borderWidth: 1,
    borderColor: 'rgba(120,120,120,0.25)',
  },
  avatarChoiceSelected: {
    borderColor: '#0a7ea4',
    borderWidth: 2,
  },
  button: {
    backgroundColor: '#0a7ea4',
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  linkButton: {
    paddingVertical: 6,
  },
});

