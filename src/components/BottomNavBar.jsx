import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

const TABS = [
  { key: 'home', label: 'Home' },
  { key: 'services', label: 'Services' },
  { key: 'settings', label: 'Settings' },
];

function BottomNavBar({ activeTab, onSelectTab, totalCount, urgentCount }) {
  return (
    <View style={styles.container}>
      {TABS.map((tab) => {
        const isActive = activeTab === tab.key;
        let badgeText = null;
        if (tab.key === 'home' && urgentCount > 0) {
          badgeText = String(urgentCount);
        } else if (tab.key === 'services' && totalCount > 0) {
          badgeText = String(totalCount);
        }

        return (
          <Pressable
            key={tab.key}
            onPress={() => onSelectTab(tab.key)}
            style={({ pressed }) => [styles.tabButton, pressed && styles.pressed]}
            accessibilityRole="tab"
            accessibilityState={{ selected: isActive }}
            accessibilityLabel={tab.label}
          >
            <View
              style={[
                styles.activeIndicator,
                isActive && styles.activeIndicatorVisible,
              ]}
            />
            <View style={styles.labelRow}>
              <Text style={[styles.tabLabel, isActive && styles.tabLabelActive]}>
                {tab.label}
              </Text>
              {badgeText ? (
                <View
                  style={[
                    styles.badge,
                    tab.key === 'home' ? styles.urgentBadge : styles.countBadge,
                  ]}
                >
                  <Text
                    style={[
                      styles.badgeText,
                      tab.key === 'home'
                        ? styles.urgentBadgeText
                        : styles.countBadgeText,
                    ]}
                  >
                    {badgeText}
                  </Text>
                </View>
              ) : null}
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#CBD5E1',
    paddingBottom: 6,
  },
  tabButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingBottom: 10,
  },
  activeIndicator: {
    width: 36,
    height: 3,
    borderRadius: 999,
    backgroundColor: 'transparent',
    marginBottom: 8,
  },
  activeIndicatorVisible: {
    backgroundColor: '#2563EB',
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  tabLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#64748B',
  },
  tabLabelActive: {
    color: '#0F172A',
    fontWeight: '800',
  },
  badge: {
    minWidth: 18,
    height: 18,
    borderRadius: 999,
    paddingHorizontal: 5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  urgentBadge: {
    backgroundColor: '#FEE2E2',
  },
  countBadge: {
    backgroundColor: '#E2E8F0',
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '800',
  },
  urgentBadgeText: {
    color: '#B91C1C',
  },
  countBadgeText: {
    color: '#334155',
  },
  pressed: {
    opacity: 0.7,
  },
});

export default BottomNavBar;
