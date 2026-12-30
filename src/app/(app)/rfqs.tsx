import { Href, Redirect } from 'expo-router';
import React from 'react';

import { useSession } from '@/features/auth/hooks/useAuth';
import {
  getVendorValidityInfo,
  needsProfileRegistration,
} from '@/features/auth/utils/gate';
import { RfqListScreen } from '@/features/rfqs/screens/RfqListScreen';

export default function VendorRfqsRoute() {
  const { user } = useSession();
  const validity = getVendorValidityInfo(user);

  if (needsProfileRegistration(user) || validity.isExpired) {
    return <Redirect href={'/(app)/vendor-profile' as Href} />;
  }

  return <RfqListScreen />;
}
