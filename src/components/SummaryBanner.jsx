import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { formatCurrency } from '../utils/dateAlerts';

function SummaryBanner({ summary, alertWindowDays = 7 }) {
  const { totalCount = 0, urgentCount = 0, trialCount = 0, monthlyTotal = 0 } = summary || {};

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.label}>Tracked</Text>
        <Text style={styles.value}>{totalCount}</Text>
        <Text style={styles.subtext}>
          {trialCount} {trialCount === 1 ? 'trial' : 'trials'}
        </Text>
      </View>

      <View style={[styles.card, urgentCount > 0 && styles.urgentCard]}>
        <Text style={[styles.label, urgentCount > 0 && styles.urgentLabel]}>
          Alerts (≤{alertWindowDays}d)
        </Text>
        <Text style={[styles.value, urgentCount > 0 && styles.urgentValue]}>{urgentCount}</Text>
        <Text style={[styles.subtext, urgentCount > 0 && styles.urgentSubtext]}>
          {urgentCount > 0 ? 'Needs review' : 'All clear'}
        </Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.label}>Est. / Mo</Text>
        <Text style={styles.moneyValue} numberOfLines={1} adjustsFontSizeToFit>
          {formatCurrency(monthlyTotal)}
        </Text>
        <Text style={styles.subtext}>Paid plans</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 12,
  },
  card: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    alignItems: 'center',
  },
  urgentCard: {
    backgroundColor: '#FEF2F2',
    borderColor: '#FCA5A5',
  },
  label: {
    fontSize: 11,
    fontWeight: '600',
    color: '#64748B',
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  urgentLabel: {
    color: '#B91C1C',
  },
  value: {
    fontSize: 20,
    fontWeight: '800',
    color: '#0F172A',
    marginTop: 2,
  },
  moneyValue: {
    fontSize: 16,
    fontWeight: '800',
    color: '#0F172A',
    marginTop: 5,
    marginBottom: 1,
  },
  urgentValue: {
    color: '#DC2626',
  },
  subtext: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 2,
  },
  urgentSubtext: {
    color: '#B91C1C',
  },
});

export default SummaryBanner;
