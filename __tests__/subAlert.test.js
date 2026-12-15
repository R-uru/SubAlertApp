import {
  calculateSummary,
  filterSubscriptions,
  formatCurrency,
  getAlertStatus,
  sortSubscriptions,
  sortSubscriptionsByUrgency,
} from '../src/utils/dateAlerts';
import { validateSubscriptionInput } from '../src/utils/validation';

jest.mock('@react-native-async-storage/async-storage', () => {
  let store = {};
  return {
    getItem: jest.fn(async (key) => (key in store ? store[key] : null)),
    setItem: jest.fn(async (key, value) => {
      store[key] = value;
    }),
    clear: jest.fn(async () => {
      store = {};
    }),
  };
});

import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  DEFAULT_SETTINGS,
  loadSettings,
  loadSubscriptions,
  saveSettings,
  saveSubscriptions,
  STORAGE_KEY,
} from '../src/storage/subscriptionStorage';

describe('validation.js', () => {
  test('accepts valid subscription input', () => {
    const result = validateSubscriptionInput({
      serviceName: 'Netflix Standard',
      planType: 'Subscription',
      cost: '549',
      billingCycle: 'Monthly',
      renewalDate: '2026-12-20',
      notes: 'Billed via GCash',
    });

    expect(result.isValid).toBe(true);
    expect(result.errors).toEqual({});
    expect(result.parsedCost).toBe(549);
  });

  test('rejects empty name, negative or non-numeric cost, and impossible calendar dates', () => {
    const result = validateSubscriptionInput({
      serviceName: '   ',
      planType: 'Subscription',
      cost: 'abc',
      billingCycle: 'Monthly',
      renewalDate: '2026-02-30',
      notes: '',
    });

    expect(result.isValid).toBe(false);
    expect(result.errors.serviceName).toBeDefined();
    expect(result.errors.cost).toBeDefined();
    expect(result.errors.renewalDate).toBeDefined();
  });

  test('rejects negative cost', () => {
    const result = validateSubscriptionInput({
      serviceName: 'Spotify',
      planType: 'Subscription',
      cost: '-50',
      billingCycle: 'Monthly',
      renewalDate: '2026-12-25',
    });

    expect(result.isValid).toBe(false);
    expect(result.errors.cost).toBeDefined();
  });
});

describe('dateAlerts.js', () => {
  const refDate = new Date(2026, 11, 15, 19, 30, 0); // 2026-12-15 local

  test('computes exact alert levels across overdue, today, warning, upcoming, and active', () => {
    expect(getAlertStatus('2026-12-13', refDate).level).toBe('overdue');
    expect(getAlertStatus('2026-12-15', refDate).level).toBe('today');
    expect(getAlertStatus('2026-12-17', refDate).level).toBe('warning');
    expect(getAlertStatus('2026-12-20', refDate).level).toBe('upcoming');
    expect(getAlertStatus('2026-12-30', refDate).level).toBe('active');
  });

  test('formats PHP currency properly', () => {
    expect(formatCurrency(0)).toBe('₱0.00');
    expect(formatCurrency(549)).toBe('₱549.00');
    expect(formatCurrency(1299.5)).toBe('₱1,299.50');
  });

  test('calculates summary excluding free trials and normalizing yearly cost', () => {
    const records = [
      { id: '1', serviceName: 'A', planType: 'Free Trial', cost: 0, billingCycle: 'Trial', renewalDate: '2026-12-16' },
      { id: '2', serviceName: 'B', planType: 'Subscription', cost: 549, billingCycle: 'Monthly', renewalDate: '2026-12-18' },
      { id: '3', serviceName: 'C', planType: 'Subscription', cost: 1200, billingCycle: 'Yearly', renewalDate: '2026-12-30' },
    ];
    const summary = calculateSummary(records, refDate);
    expect(summary.totalCount).toBe(3);
    expect(summary.trialCount).toBe(1);
    expect(summary.urgentCount).toBe(2);
    expect(summary.monthlyTotal).toBeCloseTo(649, 2);
  });

  test('sorts subscriptions by renewalDate ascending without mutating input', () => {
    const input = [
      { id: '1', serviceName: 'Later', renewalDate: '2026-12-30' },
      { id: '2', serviceName: 'Soon', renewalDate: '2026-12-16' },
    ];
    const sorted = sortSubscriptionsByUrgency(input);
    expect(sorted[0].id).toBe('2');
    expect(input[0].id).toBe('1');
  });
});

describe('subscriptionStorage.js', () => {
  beforeEach(async () => {
    await AsyncStorage.clear();
    jest.clearAllMocks();
  });

  test('returns empty array when AsyncStorage has no data', async () => {
    const records = await loadSubscriptions();
    expect(records).toEqual([]);
  });

  test('saves and reloads records via JSON.stringify and JSON.parse', async () => {
    const sample = [
      {
        id: 'sub_1',
        serviceName: 'Canva Pro',
        planType: 'Free Trial',
        cost: 0,
        billingCycle: 'Trial',
        renewalDate: '2026-12-18',
        notes: 'Cancel before 5 PM',
      },
    ];
    await saveSubscriptions(sample);
    expect(AsyncStorage.setItem).toHaveBeenCalledWith(
      STORAGE_KEY,
      JSON.stringify(sample),
    );
    const loaded = await loadSubscriptions();
    expect(loaded).toEqual(sample);
  });

  test('saves and reloads user settings with defaults', async () => {
    const initial = await loadSettings();
    expect(initial).toEqual(DEFAULT_SETTINGS);

    await saveSettings({ alertWindowDays: 14, defaultSort: 'cost_desc' });
    const updated = await loadSettings();
    expect(updated.alertWindowDays).toBe(14);
    expect(updated.defaultSort).toBe('cost_desc');
    expect(updated.defaultPlanType).toBe('Free Trial');
  });
});

describe('sorting & filtering', () => {
  const refDate = new Date(2026, 11, 15, 12, 0, 0);
  const items = [
    { id: '1', serviceName: 'Spotify', planType: 'Subscription', cost: 149, renewalDate: '2026-12-30', notes: 'GCash' },
    { id: '2', serviceName: 'Canva Pro', planType: 'Free Trial', cost: 0, renewalDate: '2026-12-16', notes: 'Cancel early' },
    { id: '3', serviceName: 'Microsoft 365', planType: 'Subscription', cost: 3499, renewalDate: '2026-12-25', notes: 'Yearly' },
  ];

  test('sorts by highest cost, lowest cost, and name A-Z', () => {
    expect(sortSubscriptions(items, 'cost_desc')[0].id).toBe('3');
    expect(sortSubscriptions(items, 'cost_asc')[0].id).toBe('2');
    expect(sortSubscriptions(items, 'name_asc')[0].id).toBe('2');
  });

  test('filters by plan type, urgency, and search query', () => {
    expect(filterSubscriptions(items, { filterType: 'Free Trial' }, refDate)).toHaveLength(1);
    expect(filterSubscriptions(items, { filterType: 'urgent', alertWindowDays: 7 }, refDate)).toHaveLength(1);
    expect(filterSubscriptions(items, { searchQuery: 'gcash' }, refDate)[0].id).toBe('1');
  });
});
