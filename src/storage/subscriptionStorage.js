import AsyncStorage from '@react-native-async-storage/async-storage';

export const STORAGE_KEY = '@subalert_subscriptions_v1';
export const SETTINGS_STORAGE_KEY = '@subalert_settings_v1';

export const DEFAULT_SETTINGS = {
  alertWindowDays: 7,
  defaultSort: 'date_asc',
  defaultPlanType: 'Free Trial',
};

/**
 * Loads saved subscription and free trial records from AsyncStorage.
 * Returns an empty array when no data has been saved yet.
 */
export async function loadSubscriptions() {
  try {
    const rawValue = await AsyncStorage.getItem(STORAGE_KEY);
    if (rawValue === null) {
      return [];
    }

    const parsed = JSON.parse(rawValue);
    if (!Array.isArray(parsed)) {
      throw new Error('Saved subscription data is corrupted and not a valid list.');
    }

    return parsed;
  } catch (error) {
    throw new Error(
      `Failed to load saved records from storage: ${error.message || 'Unknown error'}`,
    );
  }
}

/**
 * Serializes and saves subscription and free trial records to AsyncStorage.
 */
export async function saveSubscriptions(records) {
  if (!Array.isArray(records)) {
    throw new Error('Cannot save records: expected an array.');
  }

  try {
    const serialized = JSON.stringify(records);
    await AsyncStorage.setItem(STORAGE_KEY, serialized);
  } catch (error) {
    throw new Error(
      `Failed to save records to storage: ${error.message || 'Unknown error'}`,
    );
  }
}

/**
 * Loads user preferences from AsyncStorage, falling back to DEFAULT_SETTINGS.
 */
export async function loadSettings() {
  try {
    const rawValue = await AsyncStorage.getItem(SETTINGS_STORAGE_KEY);
    if (rawValue === null) {
      return { ...DEFAULT_SETTINGS };
    }
    const parsed = JSON.parse(rawValue);
    if (!parsed || typeof parsed !== 'object') {
      return { ...DEFAULT_SETTINGS };
    }
    return {
      ...DEFAULT_SETTINGS,
      ...parsed,
    };
  } catch (error) {
    return { ...DEFAULT_SETTINGS };
  }
}

/**
 * Serializes and saves user preferences to AsyncStorage.
 */
export async function saveSettings(settings) {
  try {
    const merged = { ...DEFAULT_SETTINGS, ...settings };
    await AsyncStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(merged));
    return merged;
  } catch (error) {
    throw new Error(
      `Failed to save settings: ${error.message || 'Unknown error'}`,
    );
  }
}
