import { Href, Redirect, Stack, useSegments } from 'expo-router';

import { useSession } from '@/features/auth/hooks/useAuth';
import {
  getVendorValidityInfo,
  needsProfileRegistration,
} from '@/features/auth/utils/gate';

export default function AppLayout() {
  const { isAuthenticated, isHydrated, user } = useSession();
  const segments = useSegments();

  if (isHydrated && !isAuthenticated) {
    return <Redirect href="/(auth)/login" />;
  }

  const currentRoute = segments[1];
  const validity = getVendorValidityInfo(user);
  const requiresRegistration =
    needsProfileRegistration(user) || validity.isExpired;

  if (
    isHydrated &&
    isAuthenticated &&
    requiresRegistration &&
    currentRoute !== 'vendor-profile'
  ) {
    return <Redirect href={'/(app)/vendor-profile' as Href} />;
  }

  if (
    isHydrated &&
    isAuthenticated &&
    !requiresRegistration &&
    validity.isPendingActivation &&
    currentRoute !== undefined &&
    currentRoute !== 'reset-session'
  ) {
    return <Redirect href={'/(app)' as Href} />;
  }

  return (
    <Stack
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen
        name="rfq-detail"
        options={{
          presentation: 'modal',
          animation: 'slide_from_bottom',
        }}
      />
    </Stack>
  );
}
