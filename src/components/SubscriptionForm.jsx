import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { formatLocalDateOffset } from '../utils/dateAlerts';
import {
  VALID_BILLING_CYCLES,
  VALID_PLAN_TYPES,
  validateSubscriptionInput,
} from '../utils/validation';

function createInitialFormState(defaultPlanType = 'Free Trial') {
  const isTrial = defaultPlanType === 'Free Trial';
  return {
    serviceName: '',
    planType: isTrial ? 'Free Trial' : 'Subscription',
    cost: isTrial ? '0' : '',
    billingCycle: isTrial ? 'Trial' : 'Monthly',
    renewalDate: '',
    notes: '',
  };
}

const QUICK_DATE_PRESETS = [
  { label: 'Today', offset: 0 },
  { label: '+3 Days', offset: 3 },
  { label: '+7 Days', offset: 7 },
  { label: '+30 Days', offset: 30 },
];

function SubscriptionForm({
  editingRecord,
  defaultPlanType = 'Free Trial',
  onSubmit,
  onCancelEdit,
  onValidationError,
}) {
  const [formValues, setFormValues] = useState(() =>
    createInitialFormState(defaultPlanType),
  );
  const [fieldErrors, setFieldErrors] = useState({});

  const isEditing = Boolean(editingRecord);

  useEffect(() => {
    if (editingRecord) {
      setFormValues({
        serviceName: editingRecord.serviceName || '',
        planType: editingRecord.planType || 'Subscription',
        cost: String(editingRecord.cost ?? ''),
        billingCycle: editingRecord.billingCycle || 'Monthly',
        renewalDate: editingRecord.renewalDate || '',
        notes: editingRecord.notes || '',
      });
      setFieldErrors({});
    } else {
      setFormValues(createInitialFormState(defaultPlanType));
      setFieldErrors({});
    }
  }, [editingRecord, defaultPlanType]);

  const updateField = (key, value) => {
    setFormValues((prev) => ({ ...prev, [key]: value }));
    if (fieldErrors[key]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
  };

  const handlePlanTypeSelect = (planType) => {
    setFormValues((prev) => {
      const next = { ...prev, planType };
      if (planType === 'Free Trial') {
        next.billingCycle = 'Trial';
        if (!prev.cost.trim()) {
          next.cost = '0';
        }
      } else if (prev.billingCycle === 'Trial') {
        next.billingCycle = 'Monthly';
      }
      return next;
    });
    if (fieldErrors.planType) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next.planType;
        return next;
      });
    }
  };

  const handleQuickDate = (offsetDays) => {
    const formatted = formatLocalDateOffset(offsetDays);
    updateField('renewalDate', formatted);
  };

  const handleClear = () => {
    setFormValues(createInitialFormState(defaultPlanType));
    setFieldErrors({});
  };

  const handleSavePress = async () => {
    const validation = validateSubscriptionInput(formValues);
    if (!validation.isValid) {
      setFieldErrors(validation.errors);
      if (onValidationError) {
        onValidationError('Please fix the highlighted fields before saving.');
      }
      return;
    }

    const payload = {
      serviceName: formValues.serviceName.trim(),
      planType: formValues.planType,
      cost: validation.parsedCost,
      billingCycle: formValues.billingCycle,
      renewalDate: formValues.renewalDate.trim(),
      notes: formValues.notes.trim(),
    };

    const succeeded = await onSubmit(payload);
    if (succeeded !== false && !isEditing) {
      setFormValues(createInitialFormState(defaultPlanType));
      setFieldErrors({});
    }
  };

  return (
    <View style={[styles.container, isEditing && styles.editingContainer]}>
      <View style={styles.headerRow}>
        <Text style={styles.title}>
          {isEditing ? 'Edit Record' : 'Add Subscription / Trial'}
        </Text>
        {isEditing ? (
          <View style={styles.editBadge}>
            <Text style={styles.editBadgeText}>Editing ID: {editingRecord.id.slice(0, 12)}…</Text>
          </View>
        ) : null}
      </View>

      {/* Service Name */}
      <View style={styles.fieldGroup}>
        <Text style={styles.label}>Service Name *</Text>
        <TextInput
          style={[styles.input, fieldErrors.serviceName && styles.inputError]}
          value={formValues.serviceName}
          onChangeText={(text) => updateField('serviceName', text)}
          placeholder="e.g., Netflix Standard, Canva Pro Trial"
          placeholderTextColor="#94A3B8"
          maxLength={60}
          returnKeyType="next"
        />
        {fieldErrors.serviceName ? (
          <Text style={styles.errorText}>{fieldErrors.serviceName}</Text>
        ) : null}
      </View>

      {/* Plan Type Chips */}
      <View style={styles.fieldGroup}>
        <Text style={styles.label}>Plan Type *</Text>
        <View style={styles.chipRow}>
          {VALID_PLAN_TYPES.map((type) => {
            const selected = formValues.planType === type;
            return (
              <Pressable
                key={type}
                onPress={() => handlePlanTypeSelect(type)}
                style={({ pressed }) => [
                  styles.chip,
                  selected && styles.chipSelected,
                  pressed && styles.pressed,
                ]}
              >
                <Text style={[styles.chipText, selected && styles.chipTextSelected]}>
                  {type}
                </Text>
              </Pressable>
            );
          })}
        </View>
        {fieldErrors.planType ? (
          <Text style={styles.errorText}>{fieldErrors.planType}</Text>
        ) : null}
      </View>

      {/* Cost & Billing Cycle */}
      <View style={styles.rowFields}>
        <View style={[styles.fieldGroup, styles.costField]}>
          <Text style={styles.label}>Cost (PHP ₱) *</Text>
          <TextInput
            style={[styles.input, fieldErrors.cost && styles.inputError]}
            value={formValues.cost}
            onChangeText={(text) => updateField('cost', text)}
            placeholder="0 or 549"
            placeholderTextColor="#94A3B8"
            keyboardType="decimal-pad"
          />
          {fieldErrors.cost ? <Text style={styles.errorText}>{fieldErrors.cost}</Text> : null}
        </View>

        <View style={[styles.fieldGroup, styles.cycleField]}>
          <Text style={styles.label}>Billing Cycle *</Text>
          <View style={styles.chipRow}>
            {VALID_BILLING_CYCLES.map((cycle) => {
              const selected = formValues.billingCycle === cycle;
              return (
                <Pressable
                  key={cycle}
                  onPress={() => updateField('billingCycle', cycle)}
                  style={({ pressed }) => [
                    styles.smallChip,
                    selected && styles.chipSelected,
                    pressed && styles.pressed,
                  ]}
                >
                  <Text style={[styles.smallChipText, selected && styles.chipTextSelected]}>
                    {cycle}
                  </Text>
                </Pressable>
              );
            })}
          </View>
          {fieldErrors.billingCycle ? (
            <Text style={styles.errorText}>{fieldErrors.billingCycle}</Text>
          ) : null}
        </View>
      </View>

      {/* Renewal / Trial End Date */}
      <View style={styles.fieldGroup}>
        <Text style={styles.label}>Renewal / Trial End Date (YYYY-MM-DD) *</Text>
        <TextInput
          style={[styles.input, fieldErrors.renewalDate && styles.inputError]}
          value={formValues.renewalDate}
          onChangeText={(text) => updateField('renewalDate', text)}
          placeholder="YYYY-MM-DD (e.g., 2026-12-20)"
          placeholderTextColor="#94A3B8"
          maxLength={10}
          autoCapitalize="none"
          autoCorrect={false}
        />
        <View style={styles.quickDateRow}>
          {QUICK_DATE_PRESETS.map((preset) => (
            <Pressable
              key={preset.label}
              onPress={() => handleQuickDate(preset.offset)}
              style={({ pressed }) => [styles.quickDateButton, pressed && styles.pressed]}
            >
              <Text style={styles.quickDateText}>{preset.label}</Text>
            </Pressable>
          ))}
        </View>
        {fieldErrors.renewalDate ? (
          <Text style={styles.errorText}>{fieldErrors.renewalDate}</Text>
        ) : null}
      </View>

      {/* Notes */}
      <View style={styles.fieldGroup}>
        <Text style={styles.label}>Notes (Optional)</Text>
        <TextInput
          style={[styles.input, styles.notesInput, fieldErrors.notes && styles.inputError]}
          value={formValues.notes}
          onChangeText={(text) => updateField('notes', text)}
          placeholder="e.g., Cancel before 5 PM, billed on GCash"
          placeholderTextColor="#94A3B8"
          maxLength={150}
          multiline
        />
        {fieldErrors.notes ? <Text style={styles.errorText}>{fieldErrors.notes}</Text> : null}
      </View>

      {/* Actions */}
      <View style={styles.actionRow}>
        <Pressable
          onPress={handleSavePress}
          style={({ pressed }) => [
            styles.primaryButton,
            isEditing && styles.updateButton,
            pressed && styles.pressed,
          ]}
        >
          <Text style={styles.primaryButtonText}>
            {isEditing ? 'Update Record' : 'Save Record'}
          </Text>
        </Pressable>

        {isEditing ? (
          <Pressable
            onPress={onCancelEdit}
            style={({ pressed }) => [styles.secondaryButton, pressed && styles.pressed]}
          >
            <Text style={styles.secondaryButtonText}>Cancel Edit</Text>
          </Pressable>
        ) : (
          <Pressable
            onPress={handleClear}
            style={({ pressed }) => [styles.secondaryButton, pressed && styles.pressed]}
          >
            <Text style={styles.secondaryButtonText}>Clear</Text>
          </Pressable>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    marginBottom: 14,
  },
  editingContainer: {
    borderColor: '#4F46E5',
    borderWidth: 2,
    backgroundColor: '#FAF9FF',
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
    gap: 8,
  },
  title: {
    fontSize: 16,
    fontWeight: '800',
    color: '#0F172A',
  },
  editBadge: {
    backgroundColor: '#E0E7FF',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  editBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#3730A3',
  },
  fieldGroup: {
    marginBottom: 10,
  },
  rowFields: {
    flexDirection: 'row',
    gap: 10,
  },
  costField: {
    flex: 1,
  },
  cycleField: {
    flex: 1.5,
  },
  label: {
    fontSize: 12,
    fontWeight: '700',
    color: '#334155',
    marginBottom: 5,
  },
  input: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 8,
    paddingHorizontal: 11,
    paddingVertical: 9,
    fontSize: 14,
    color: '#0F172A',
  },
  notesInput: {
    minHeight: 54,
    textAlignVertical: 'top',
  },
  inputError: {
    borderColor: '#DC2626',
    backgroundColor: '#FEF2F2',
  },
  errorText: {
    color: '#DC2626',
    fontSize: 12,
    fontWeight: '600',
    marginTop: 4,
  },
  chipRow: {
    flexDirection: 'row',
    gap: 6,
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
  smallChip: {
    flex: 1,
    paddingVertical: 9,
    paddingHorizontal: 4,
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
    fontSize: 13,
    fontWeight: '600',
    color: '#334155',
  },
  smallChipText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#334155',
  },
  chipTextSelected: {
    color: '#FFFFFF',
  },
  quickDateRow: {
    flexDirection: 'row',
    gap: 6,
    marginTop: 6,
  },
  quickDateButton: {
    flex: 1,
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    borderRadius: 6,
    paddingVertical: 6,
    alignItems: 'center',
  },
  quickDateText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#1D4ED8',
  },
  actionRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 6,
  },
  primaryButton: {
    flex: 1.5,
    backgroundColor: '#2563EB',
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
  },
  updateButton: {
    backgroundColor: '#4F46E5',
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  secondaryButton: {
    flex: 1,
    backgroundColor: '#F1F5F9',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
  },
  secondaryButtonText: {
    color: '#334155',
    fontSize: 14,
    fontWeight: '700',
  },
  pressed: {
    opacity: 0.72,
  },
});

export default SubscriptionForm;
