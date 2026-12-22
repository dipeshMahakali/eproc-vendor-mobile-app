import { Redirect, Stack } from 'expo-router';

import { useSession } from '@/features/auth/hooks/useAuth';

export default function AuthLayout() {
  const { isAuthenticated, isHydrated } = useSession();

  if (isHydrated && isAuthenticated) {
    return <Redirect href="/(app)" />;
  }

  return (
    <Stack
      screenOptions={{
        headerShown: false,
      }}
    />
  );
}
