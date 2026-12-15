import React from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { formatCurrency } from '../utils/dateAlerts';
import SubscriptionCard from './SubscriptionCard';
import SummaryBanner from './SummaryBanner';

function HomeDashboard({
  summary,
  urgentRecords,
  alertWindowDays,
  editingRecordId,
  onEdit,
  onDelete,
  onOpenServices,
  onOpenAdd,
}) {
  const renderHeader = () => (
    <View>
      <SummaryBanner summary={summary} alertWindowDays={alertWindowDays} />

      {/* Spending Overview Card */}
      <View style={styles.overviewCard}>
        <View style={styles.overviewRow}>
          <View style={styles.overviewItem}>
            <Text style={styles.overviewLabel}>Est. Yearly Spend</Text>
            <Text style={styles.overviewValue}>
              {formatCurrency(summary.yearlyTotal)}
            </Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.overviewItem}>
            <Text style={styles.overviewLabel}>Plan Breakdown</Text>
            <Text style={styles.overviewValue}>
              {summary.paidCount} Paid · {summary.trialCount} Trials
            </Text>
          </View>
        </View>
      </View>

      {/* Urgent Section Header */}
      <View style={styles.sectionHeader}>
        <View>
          <Text style={styles.sectionTitle}>
            Due Within {alertWindowDays} Days ({urgentRecords.length})
          </Text>
          <Text style={styles.sectionSubtitle}>
            Priority renewals and expiring free trials
          </Text>
        </View>

        <Pressable
          onPress={onOpenServices}
          style={({ pressed }) => [styles.linkButton, pressed && styles.pressed]}
          accessibilityRole="button"
        >
          <Text style={styles.linkButtonText}>View All</Text>
        </Pressable>
      </View>
    </View>
  );

  const renderEmptyUrgent = () => (
    <View style={styles.emptyCard}>
      <Text style={styles.emptyTitle}>
        {summary.totalCount === 0
          ? 'No Subscriptions or Free Trials Yet'
          : 'No Urgent Alerts Right Now'}
      </Text>
      <Text style={styles.emptySubtitle}>
        {summary.totalCount === 0
          ? 'Tap "+ Add New" to start tracking recurring bills and free trial end dates.'
          : `You have no services due within the next ${alertWindowDays} days. Open the Services tab to view, filter, or sort all tracked items.`}
      </Text>
      <View style={styles.emptyActions}>
        <Pressable
          onPress={summary.totalCount === 0 ? onOpenAdd : onOpenServices}
          style={({ pressed }) => [styles.ctaButton, pressed && styles.pressed]}
          accessibilityRole="button"
        >
          <Text style={styles.ctaButtonText}>
            {summary.totalCount === 0 ? '+ Add First Record' : 'Go to Services'}
          </Text>
        </Pressable>
      </View>
    </View>
  );

  return (
    <FlatList
      data={urgentRecords}
      keyExtractor={(item) => item.id}
      ListHeaderComponent={renderHeader}
      renderItem={({ item }) => (
        <SubscriptionCard
          item={item}
          alertWindowDays={alertWindowDays}
          isBeingEdited={editingRecordId === item.id}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      )}
      ListEmptyComponent={renderEmptyUrgent}
      contentContainerStyle={styles.listContent}
      showsVerticalScrollIndicator={false}
    />
  );
}

const styles = StyleSheet.create({
  listContent: {
    paddingBottom: 24,
  },
  overviewCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    paddingVertical: 12,
    paddingHorizontal: 14,
    marginBottom: 14,
  },
  overviewRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  overviewItem: {
    flex: 1,
  },
  divider: {
    width: 1,
    height: 30,
    backgroundColor: '#E2E8F0',
    marginHorizontal: 12,
  },
  overviewLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: '#64748B',
    textTransform: 'uppercase',
    letterSpacing: 0.3,
  },
  overviewValue: {
    fontSize: 14,
    fontWeight: '800',
    color: '#0F172A',
    marginTop: 3,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#0F172A',
  },
  sectionSubtitle: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 2,
  },
  linkButton: {
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  linkButtonText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#1D4ED8',
  },
  emptyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    paddingVertical: 26,
    paddingHorizontal: 18,
    alignItems: 'center',
  },
  emptyTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: '#0F172A',
    textAlign: 'center',
    marginBottom: 6,
  },
  emptySubtitle: {
    fontSize: 13,
    color: '#64748B',
    textAlign: 'center',
    lineHeight: 19,
  },
  emptyActions: {
    marginTop: 14,
  },
  ctaButton: {
    backgroundColor: '#2563EB',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
  },
  ctaButtonText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  pressed: {
    opacity: 0.72,
  },
});

export default HomeDashboard;
