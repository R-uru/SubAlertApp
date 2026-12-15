import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { formatCurrency, getAlertStatus } from '../utils/dateAlerts';

function SubscriptionCard({
  item,
  alertWindowDays = 7,
  isBeingEdited,
  onEdit,
  onDelete,
}) {
  const alertStatus = getAlertStatus(item.renewalDate, new Date(), alertWindowDays);
  const isTrial = item.planType === 'Free Trial';

  return (
    <View style={[styles.card, isBeingEdited && styles.editingCard]}>
      {/* Top Row: Service Name + Alert Status Badge */}
      <View style={styles.topRow}>
        <View style={styles.titleBlock}>
          <Text style={styles.serviceName} numberOfLines={2}>
            {item.serviceName}
          </Text>
          <View
            style={[
              styles.planPill,
              isTrial ? styles.trialPill : styles.subscriptionPill,
            ]}
          >
            <Text
              style={[
                styles.planPillText,
                isTrial ? styles.trialPillText : styles.subscriptionPillText,
              ]}
            >
              {item.planType}
            </Text>
          </View>
        </View>

        <View
          style={[
            styles.alertBadge,
            {
              backgroundColor: alertStatus.backgroundColor,
              borderColor: alertStatus.borderColor,
            },
          ]}
        >
          <Text style={[styles.alertBadgeText, { color: alertStatus.textColor }]}>
            {alertStatus.label}
          </Text>
        </View>
      </View>

      {/* Details Row: Cost / Cycle + Renewal Date */}
      <View style={styles.detailsRow}>
        <View style={styles.detailItem}>
          <Text style={styles.detailLabel}>Cost & Cycle</Text>
          <Text style={styles.detailValue}>
            {formatCurrency(item.cost)} · {item.billingCycle}
          </Text>
        </View>

        <View style={styles.detailItemRight}>
          <Text style={styles.detailLabel}>
            {isTrial ? 'Trial Ends' : 'Next Renewal'}
          </Text>
          <Text style={styles.detailValue}>{item.renewalDate}</Text>
        </View>
      </View>

      {/* Optional Notes */}
      {item.notes ? (
        <View style={styles.notesBox}>
          <Text style={styles.notesText}>Note: {item.notes}</Text>
        </View>
      ) : null}

      {/* Action Buttons */}
      <View style={styles.actionsRow}>
        <Pressable
          onPress={() => onEdit(item)}
          style={({ pressed }) => [styles.editButton, pressed && styles.pressed]}
          accessibilityRole="button"
          accessibilityLabel={`Edit ${item.serviceName}`}
        >
          <Text style={styles.editButtonText}>
            {isBeingEdited ? 'Editing…' : 'Edit'}
          </Text>
        </Pressable>

        <Pressable
          onPress={() => onDelete(item)}
          style={({ pressed }) => [styles.deleteButton, pressed && styles.pressed]}
          accessibilityRole="button"
          accessibilityLabel={`Delete ${item.serviceName}`}
        >
          <Text style={styles.deleteButtonText}>Delete</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginBottom: 10,
  },
  editingCard: {
    borderColor: '#4F46E5',
    borderWidth: 2,
    backgroundColor: '#F5F3FF',
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 8,
    marginBottom: 10,
  },
  titleBlock: {
    flex: 1,
    gap: 5,
  },
  serviceName: {
    fontSize: 16,
    fontWeight: '800',
    color: '#0F172A',
  },
  planPill: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
  },
  trialPill: {
    backgroundColor: '#EDE9FE',
  },
  subscriptionPill: {
    backgroundColor: '#E0F2FE',
  },
  planPillText: {
    fontSize: 11,
    fontWeight: '700',
  },
  trialPillText: {
    color: '#6D28D9',
  },
  subscriptionPillText: {
    color: '#0369A1',
  },
  alertBadge: {
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 8,
    borderWidth: 1,
    maxWidth: '48%',
  },
  alertBadgeText: {
    fontSize: 11,
    fontWeight: '800',
    textAlign: 'center',
  },
  detailsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: '#F8FAFC',
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 10,
    marginBottom: 10,
  },
  detailItem: {
    flex: 1,
  },
  detailItemRight: {
    alignItems: 'flex-end',
  },
  detailLabel: {
    fontSize: 11,
    color: '#64748B',
    fontWeight: '600',
  },
  detailValue: {
    fontSize: 13,
    color: '#0F172A',
    fontWeight: '700',
    marginTop: 2,
  },
  notesBox: {
    backgroundColor: '#FFFBEB',
    borderLeftWidth: 3,
    borderLeftColor: '#F59E0B',
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 6,
    marginBottom: 10,
  },
  notesText: {
    fontSize: 12,
    color: '#78350F',
    lineHeight: 17,
  },
  actionsRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 8,
  },
  editButton: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
  },
  editButtonText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#1D4ED8',
  },
  deleteButton: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
  },
  deleteButtonText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#DC2626',
  },
  pressed: {
    opacity: 0.7,
  },
});

export default SubscriptionCard;
