import * as WebBrowser from 'expo-web-browser';
import { Linking, Platform } from 'react-native';

import { env } from '@/config/env';
import { colors } from '@/theme';

export type PolicyKey = 'privacy' | 'terms' | 'refund';

export const POLICY_PATHS: Record<PolicyKey, string> = {
  privacy: 'privacy-policy',
  terms: 'terms-conditions',
  refund: 'refund-policy',
};

export const POLICY_TITLES: Record<PolicyKey, string> = {
  privacy: 'Privacy Policy',
  terms: 'Terms & Conditions',
  refund: 'Refund Policy',
};

type PolicyListener = (policy: PolicyKey) => void;
const listeners = new Set<PolicyListener>();

export function subscribePolicyModal(listener: PolicyListener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getPolicyUrl(policy: PolicyKey): string {
  return `${env.webUrl}/${POLICY_PATHS[policy]}`;
}

export async function openPolicyPage(policy: PolicyKey): Promise<void> {
  if (Platform.OS !== 'web' && listeners.size > 0) {
    listeners.forEach((listener) => listener(policy));
    return;
  }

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
