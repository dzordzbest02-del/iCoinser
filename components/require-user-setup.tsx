import { useEffect } from 'react';
import { useRouter } from 'expo-router';

import { useSession } from '@/state/session';

export function useRequireUserSetup() {
  const router = useRouter();
  const ready = useSession((s) => s.ready);
  const userDoc = useSession((s) => s.userDoc);

  useEffect(() => {
    if (!ready) return;
    if (!userDoc) return;
    if (!userDoc.displayName) {
      router.replace('/profile');
      return;
    }
    if (!userDoc.tutorialDone) {
      router.replace('/tutorial');
    }
  }, [ready, router, userDoc]);
}

