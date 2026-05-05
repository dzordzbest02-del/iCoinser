import { Text, View } from 'react-native';
import type { AvatarId } from '@/lib/types';

const AVATARS: Record<AvatarId, { bg: string; emoji: string }> = {
  a1: { bg: '#1abc9c', emoji: '😎' },
  a2: { bg: '#3498db', emoji: '🧠' },
  a3: { bg: '#9b59b6', emoji: '👑' },
  a4: { bg: '#e67e22', emoji: '🤑' },
  a5: { bg: '#e74c3c', emoji: '🔥' },
  a6: { bg: '#2ecc71', emoji: '🍀' },
};

export function avatarIds(): AvatarId[] {
  return Object.keys(AVATARS) as AvatarId[];
}

export function AvatarBubble({ avatarId, size = 48 }: { avatarId: AvatarId; size?: number }) {
  const avatar = AVATARS[avatarId];
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: avatar.bg,
        alignItems: 'center',
        justifyContent: 'center',
      }}>
      <Text style={{ fontSize: Math.floor(size * 0.55) }}>{avatar.emoji}</Text>
    </View>
  );
}

export function avatarEmoji(avatarId: AvatarId) {
  return AVATARS[avatarId].emoji;
}

