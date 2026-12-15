import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SORT_OPTIONS } from '../utils/dateAlerts';
import { VALID_PLAN_TYPES } from '../utils/validation';

const ALERT_WINDOW_OPTIONS = [
  { days: 3, label: '3 Days' },
  { days: 7, label: '7 Days' },
  { days: 14, label: '14 Days' },
];

function SettingsPanel({
  settings,
  totalCount,
  onUpdateSettings,
  onLoadSampleData,
  onClearAllRecords,
}) {
  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      {/* Alert Window */}
      <View style={styles.sectionCard}>
        <Text style={styles.sectionTitle}>Alert Warning Window</Text>
        <Text style={styles.sectionDescription}>
          Highlight subscriptions and free trials due within this many days as urgent alerts.
        </Text>
        <View style={styles.chipRow}>
          {ALERT_WINDOW_OPTIONS.map((option) => {
            const selected = settings.alertWindowDays === option.days;
            return (
              <Pressable
                key={option.days}
                onPress={() => onUpdateSettings({ alertWindowDays: option.days })}
                style={({ pressed }) => [
                  styles.chip,
                  selected && styles.chipSelected,
                  pressed && styles.pressed,
                ]}
              >
                <Text style={[styles.chipText, selected && styles.chipTextSelected]}>
                  {option.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      {/* Default Sort Order */}
      <View style={styles.sectionCard}>
        <Text style={styles.sectionTitle}>Default Sort Order</Text>
        <Text style={styles.sectionDescription}>
          Choose how your Services list is ordered automatically when you open the app.
        </Text>
        <View style={styles.chipGrid}>
          {SORT_OPTIONS.map((option) => {
            const selected = settings.defaultSort === option.key;
            return (
              <Pressable
                key={option.key}
                onPress={() => onUpdateSettings({ defaultSort: option.key })}
                style={({ pressed }) => [
                  styles.gridChip,
                  selected && styles.chipSelected,
                  pressed && styles.pressed,
                ]}
              >
                <Text style={[styles.chipText, selected && styles.chipTextSelected]}>
                  {option.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      {/* Default Plan Type */}
      <View style={styles.sectionCard}>
        <Text style={styles.sectionTitle}>Default New Record Type</Text>
        <Text style={styles.sectionDescription}>
          Pre-select your preferred plan type when opening the Add form.
        </Text>
        <View style={styles.chipRow}>
          {VALID_PLAN_TYPES.map((planType) => {
            const selected = settings.defaultPlanType === planType;
            return (
              <Pressable
                key={planType}
                onPress={() => onUpdateSettings({ defaultPlanType: planType })}
                style={({ pressed }) => [
                  styles.chip,
                  selected && styles.chipSelected,
                  pressed && styles.pressed,
                ]}
              >
                <Text style={[styles.chipText, selected && styles.chipTextSelected]}>
                  {planType}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      {/* Data Management */}
      <View style={styles.sectionCard}>
        <Text style={styles.sectionTitle}>Data Management</Text>
        <Text style={styles.sectionDescription}>
          Currently storing {totalCount} {totalCount === 1 ? 'record' : 'records'} locally in AsyncStorage.
        </Text>

        <View style={styles.buttonStack}>
          <Pressable
            onPress={onLoadSampleData}
            style={({ pressed }) => [styles.secondaryAction, pressed && styles.pressed]}
            accessibilityRole="button"
          >
            <Text style={styles.secondaryActionText}>
              Load 5 Sample Records
            </Text>
          </Pressable>

          <Pressable
            onPress={onClearAllRecords}
            style={({ pressed }) => [
              styles.dangerAction,
              totalCount === 0 && styles.disabledAction,
              pressed && styles.pressed,
            ]}
            disabled={totalCount === 0}
            accessibilityRole="button"
          >
            <Text style={styles.dangerActionText}>Clear All Saved Records</Text>
          </Pressable>
        </View>
      </View>

      {/* App Info */}
      <View style={styles.infoFooter}>
        <Text style={styles.infoTitle}>SubAlert v1.0</Text>
        <Text style={styles.infoText}>
          Local-first Subscription &amp; Free Trial Tracker powered by React Native &amp; AsyncStorage.
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
  },
  content: {
    paddingBottom: 24,
  },
  sectionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 14,
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#0F172A',
    marginBottom: 4,
  },
  sectionDescription: {
    fontSize: 12,
    color: '#64748B',
    lineHeight: 17,
    marginBottom: 12,
  },
  chipRow: {
    flexDirection: 'row',
    gap: 8,
  },
  chipGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    flex: 1,
    paddingVertical: 9,
    paddingHorizontal: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    backgroundColor: '#F8FAFC',
    alignItems: 'center',
  },
  gridChip: {
    width: '48%',
    paddingVertical: 9,
    paddingHorizontal: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    backgroundColor: '#F8FAFC',
    alignItems: 'center',
  },
  chipSelected: {
    backgroundColor: '#1E293B',
    borderColor: '#1E293B',
  },
  chipText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#334155',
  },
  chipTextSelected: {
    color: '#FFFFFF',
  },
  buttonStack: {
    gap: 8,
  },
  secondaryAction: {
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    borderRadius: 10,
    paddingVertical: 11,
    alignItems: 'center',
  },
  secondaryActionText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#1D4ED8',
  },
  dangerAction: {
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    borderRadius: 10,
    paddingVertical: 11,
    alignItems: 'center',
  },
  disabledAction: {
    opacity: 0.45,
  },
  dangerActionText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#DC2626',
  },
  infoFooter: {
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 16,
  },
  infoTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#475569',
  },
  infoText: {
    fontSize: 11,
    color: '#64748B',
    textAlign: 'center',
    marginTop: 3,
    lineHeight: 16,
  },
  pressed: {
    opacity: 0.72,
  },
});

export default SettingsPanel;
