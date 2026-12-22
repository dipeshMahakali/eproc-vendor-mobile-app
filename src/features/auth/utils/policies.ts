import * as WebBrowser from 'expo-web-browser';
import { Linking } from 'react-native';

import { env } from '@/config/env';
import { colors } from '@/theme';

export type PolicyKey = 'privacy' | 'terms' | 'refund';

export const POLICY_PATHS: Record<PolicyKey, string> = {
  privacy: 'privacy-policy',
  terms: 'terms-conditions',
  refund: 'refund-policy',
};

export function getPolicyUrl(policy: PolicyKey): string {
  return `${env.webUrl}/${POLICY_PATHS[policy]}`;
}

export async function openPolicyPage(policy: PolicyKey): Promise<void> {
  const url = getPolicyUrl(policy);
  try {
    await WebBrowser.openBrowserAsync(url, {
      presentationStyle: WebBrowser.WebBrowserPresentationStyle.PAGE_SHEET,
      controlsColor: colors.primary,
    });
  } catch {
    await Linking.openURL(url);
  }
}
