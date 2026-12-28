import { Href, Redirect } from 'expo-router';
import React from 'react';

import { useSession } from '@/features/auth/hooks/useAuth';
import {
  getVendorValidityInfo,
  needsProfileRegistration,
} from '@/features/auth/utils/gate';
import { DashboardScreen } from '@/features/dashboard/screens/DashboardScreen';

export default function VendorHomeRoute() {
  const { user } = useSession();
  const validity = getVendorValidityInfo(user);

  if (needsProfileRegistration(user) || validity.isExpired) {
    return <Redirect href={'/(app)/vendor-profile' as Href} />;
  }

  return <DashboardScreen />;
}
