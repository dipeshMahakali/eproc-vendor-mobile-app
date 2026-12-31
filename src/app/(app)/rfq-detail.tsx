import { useLocalSearchParams } from 'expo-router';
import React from 'react';

import { RfqDetailScreen } from '@/features/rfqs/screens/RfqDetailScreen';
import type { RfqDetailsMode } from '@/features/rfqs/types/rfq.types';

export default function RfqDetailRoute() {
  const params = useLocalSearchParams<{
    rfqNumber?: string;
    mode?: string;
  }>();

  const rfqNumber = typeof params.rfqNumber === 'string' ? params.rfqNumber : '';
  const mode: RfqDetailsMode =
    params.mode === 'apply' || params.mode === 'edit' ? params.mode : 'view';

  return (
    <RfqDetailScreen collectiveRfqNumber={rfqNumber} mode={mode} />
  );
}
