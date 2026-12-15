import React from 'react';
import {
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { FILTER_OPTIONS, SORT_OPTIONS } from '../utils/dateAlerts';
import SubscriptionCard from './SubscriptionCard';

function ServicesListPanel({
  records,
  totalCount,
  searchQuery,
  onChangeSearch,
  filterType,
  onChangeFilter,
  sortBy,
  onChangeSort,
  alertWindowDays,
  editingRecordId,
  onEdit,
  onDelete,
  onResetFilters,
}) {
  const hasActiveFilters = Boolean(searchQuery.trim()) || filterType !== 'all';

  const renderEmptyState = () => {
    if (totalCount === 0) {
      return (
        <View style={styles.emptyState}>
          <Text style={styles.emptyTitle}>No Subscriptions or Free Trials Yet</Text>
          <Text style={styles.emptySubtitle}>
            Tap "+ Add New" above to track a recurring subscription or expiring free trial.
          </Text>
        </View>
      );
    }

    return (
      <View style={styles.emptyState}>
        <Text style={styles.emptyTitle}>No Matching Services</Text>
        <Text style={styles.emptySubtitle}>
          No tracked items match your current search or filter selection.
        </Text>
        <Pressable
          onPress={onResetFilters}
          style={({ pressed }) => [styles.resetButton, pressed && styles.pressed]}
          accessibilityRole="button"
        >
          <Text style={styles.resetButtonText}>Reset Filters</Text>
        </Pressable>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      {/* Controls Card: Search, Filter, Sort */}
      <View style={styles.controlsCard}>
        <View style={styles.searchRow}>
          <TextInput
            style={styles.searchInput}
            value={searchQuery}
            onChangeText={onChangeSearch}
            placeholder="Search by service name or note..."
            placeholderTextColor="#94A3B8"
            returnKeyType="search"
          />
          {searchQuery ? (
            <Pressable
              onPress={() => onChangeSearch('')}
              style={({ pressed }) => [styles.clearSearchBtn, pressed && styles.pressed]}
              accessibilityRole="button"
            >
              <Text style={styles.clearSearchText}>Clear</Text>
            </Pressable>
          ) : null}
        </View>

        {/* Filter Chips */}
        <Text style={styles.controlLabel}>Filter</Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipRow}
          style={styles.chipScroll}
        >
          {FILTER_OPTIONS.map((option) => {
            const selected = filterType === option.key;
            return (
              <Pressable
                key={option.key}
                onPress={() => onChangeFilter(option.key)}
                style={({ pressed }) => [
                  styles.filterChip,
                  selected && styles.filterChipSelected,
                  pressed && styles.pressed,
                ]}
              >
                <Text
                  style={[
                    styles.filterChipText,
                    selected && styles.filterChipTextSelected,
                  ]}
                >
                  {option.label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {/* Sort Chips */}
        <Text style={styles.controlLabel}>Sort By</Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipRow}
        >
          {SORT_OPTIONS.map((option) => {
            const selected = sortBy === option.key;
            return (
              <Pressable
                key={option.key}
                onPress={() => onChangeSort(option.key)}
                style={({ pressed }) => [
                  styles.sortChip,
                  selected && styles.sortChipSelected,
                  pressed && styles.pressed,
                ]}
              >
                <Text
                  style={[
                    styles.sortChipText,
                    selected && styles.sortChipTextSelected,
                  ]}
                >
                  {option.label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      {/* Results Header */}
      <View style={styles.resultsHeader}>
        <Text style={styles.resultsTitle}>
          Showing {records.length} of {totalCount}
        </Text>
        {hasActiveFilters ? (
          <Pressable
            onPress={onResetFilters}
            style={({ pressed }) => [pressed && styles.pressed]}
          >
            <Text style={styles.clearFiltersLink}>Reset Filters</Text>
          </Pressable>
        ) : null}
      </View>

      {/* FlatList */}
      <FlatList
        data={records}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <SubscriptionCard
            item={item}
            alertWindowDays={alertWindowDays}
            isBeingEdited={editingRecordId === item.id}
            onEdit={onEdit}
            onDelete={onDelete}
          />
        )}
        ListEmptyComponent={renderEmptyState}
        contentContainerStyle={
          records.length === 0 ? styles.emptyListContent : styles.listContent
        }
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  controlsCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 12,
    marginBottom: 10,
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 10,
  },
  searchInput: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: 13,
    color: '#0F172A',
  },
  clearSearchBtn: {
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: '#F1F5F9',
    borderWidth: 1,
    borderColor: '#CBD5E1',
  },
  clearSearchText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#475569',
  },
  controlLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: '#64748B',
    textTransform: 'uppercase',
    letterSpacing: 0.4,
    marginBottom: 6,
  },
  chipScroll: {
    marginBottom: 10,
  },
  chipRow: {
    flexDirection: 'row',
    gap: 6,
    paddingRight: 4,
  },
  filterChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    backgroundColor: '#F8FAFC',
  },
  filterChipSelected: {
    backgroundColor: '#1E293B',
    borderColor: '#1E293B',
  },
  filterChipText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#334155',
  },
  filterChipTextSelected: {
    color: '#FFFFFF',
  },
  sortChip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#BFDBFE',
    backgroundColor: '#EFF6FF',
  },
  sortChipSelected: {
    backgroundColor: '#2563EB',
    borderColor: '#2563EB',
  },
  sortChipText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#1D4ED8',
  },
  sortChipTextSelected: {
    color: '#FFFFFF',
  },
  resultsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  resultsTitle: {
    fontSize: 13,
    fontWeight: '800',
    color: '#1E293B',
  },
  clearFiltersLink: {
    fontSize: 12,
    fontWeight: '700',
    color: '#2563EB',
  },
  listContent: {
    paddingBottom: 24,
  },
  emptyListContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingBottom: 30,
  },
  emptyState: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    paddingVertical: 28,
    paddingHorizontal: 20,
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
  resetButton: {
    marginTop: 12,
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
  },
  resetButtonText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#1D4ED8',
  },
  pressed: {
    opacity: 0.72,
  },
});

export default ServicesListPanel;
