import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

const AUTH_TOKEN_KEY = 'eproc_auth_token';

// Web fallback stays strictly in memory (never localStorage/AsyncStorage)
const webMemoryStore = new Map<string, string>();

async function getItem(key: string): Promise<string | null> {
  if (Platform.OS === 'web') {
    return webMemoryStore.get(key) ?? null;
  }
  return SecureStore.getItemAsync(key);
}

async function setItem(key: string, value: string): Promise<void> {
  if (Platform.OS === 'web') {
    webMemoryStore.set(key, value);
    return;
  }
  await SecureStore.setItemAsync(key, value);
}

async function deleteItem(key: string): Promise<void> {
  if (Platform.OS === 'web') {
    webMemoryStore.delete(key);
    return;
  }
  await SecureStore.deleteItemAsync(key);
}

export const secureStorage = {
  getItem,
  setItem,
  deleteItem,
  getAuthToken: () => getItem(AUTH_TOKEN_KEY),
  setAuthToken: (token: string) => setItem(AUTH_TOKEN_KEY, token),
  clearAuthToken: () => deleteItem(AUTH_TOKEN_KEY),
} as const;
