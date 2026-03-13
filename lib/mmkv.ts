import * as FileSystem from "expo-file-system/legacy";

/**
 * Thin wrapper that uses expo-file-system (legacy API) for key-value persistence.
 * AsyncStorage v3 dropped the legacy native module, so it crashes in
 * Expo Go. FileSystem is always available.
 *
 * When you eject to a dev build, swap back to react-native-mmkv for speed.
 */
const dir = `${FileSystem.documentDirectory}kv/`;

async function ensureDir() {
  const info = await FileSystem.getInfoAsync(dir);
  if (!info.exists) {
    await FileSystem.makeDirectoryAsync(dir, { intermediates: true });
  }
}

const pathFor = (key: string) => `${dir}${encodeURIComponent(key)}.json`;

export const storage = {
  getString: async (key: string): Promise<string | null> => {
    try {
      const path = pathFor(key);
      const info = await FileSystem.getInfoAsync(path);
      if (!info.exists) return null;
      return await FileSystem.readAsStringAsync(path);
    } catch {
      return null;
    }
  },
  set: async (key: string, value: string): Promise<void> => {
    await ensureDir();
    await FileSystem.writeAsStringAsync(pathFor(key), value);
  },
  delete: async (key: string): Promise<void> => {
    try {
      await FileSystem.deleteAsync(pathFor(key), { idempotent: true });
    } catch {
      // ignore
    }
  },
};

export const mmkvKeys = {
  ACTIVE_WORKOUT: "active-workout-session",
} as const;
