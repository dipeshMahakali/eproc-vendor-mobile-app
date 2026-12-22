import { Redirect, Stack } from 'expo-router';

import { useSession } from '@/features/auth/hooks/useAuth';

export default function AppLayout() {
  const { isAuthenticated, isHydrated } = useSession();

  if (isHydrated && !isAuthenticated) {
    return <Redirect href="/(auth)/login" />;
  }

  return (
    <Stack
      screenOptions={{
        headerShown: false,
      }}
    />
  );
}
