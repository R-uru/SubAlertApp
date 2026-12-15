import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {
  SafeAreaProvider,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';
import BottomNavBar from './src/components/BottomNavBar';
import FeedbackBanner from './src/components/FeedbackBanner';
import HomeDashboard from './src/components/HomeDashboard';
import ServicesListPanel from './src/components/ServicesListPanel';
import SettingsPanel from './src/components/SettingsPanel';
import SubscriptionForm from './src/components/SubscriptionForm';
import {
  DEFAULT_SETTINGS,
  loadSettings,
  loadSubscriptions,
  saveSettings,
  saveSubscriptions,
} from './src/storage/subscriptionStorage';
import {
  calculateSummary,
  filterSubscriptions,
  formatLocalDateOffset,
  getAlertStatus,
  sortSubscriptions,
} from './src/utils/dateAlerts';

function generateRecordId() {
  return `sub_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
}

function buildSampleRecords() {
  const nowIso = new Date().toISOString();
  return [
    {
      id: `sub_sample_1_${Date.now()}`,
      serviceName: 'Canva Pro',
      planType: 'Free Trial',
      cost: 0,
      billingCycle: 'Trial',
      renewalDate: formatLocalDateOffset(0),
      notes: 'Cancel before 5 PM',
      updatedAt: nowIso,
    },
    {
      id: `sub_sample_2_${Date.now()}`,
      serviceName: 'Adobe Creative Cloud',
      planType: 'Free Trial',
      cost: 0,
      billingCycle: 'Trial',
      renewalDate: formatLocalDateOffset(3),
      notes: 'Export project files first',
      updatedAt: nowIso,
    },
    {
      id: `sub_sample_3_${Date.now()}`,
      serviceName: 'Netflix Standard',
      planType: 'Subscription',
      cost: 549,
      billingCycle: 'Monthly',
      renewalDate: formatLocalDateOffset(7),
      notes: 'Shared family account',
      updatedAt: nowIso,
    },
    {
      id: `sub_sample_4_${Date.now()}`,
      serviceName: 'Spotify Individual',
      planType: 'Subscription',
      cost: 149,
      billingCycle: 'Monthly',
      renewalDate: formatLocalDateOffset(14),
      notes: 'Billed via GCash',
      updatedAt: nowIso,
    },
    {
      id: `sub_sample_5_${Date.now()}`,
      serviceName: 'Microsoft 365 Personal',
      planType: 'Subscription',
      cost: 3499,
      billingCycle: 'Yearly',
      renewalDate: formatLocalDateOffset(30),
      notes: 'Annual cloud backup',
      updatedAt: nowIso,
    },
  ];
}

function SubAlertScreen() {
  const insets = useSafeAreaInsets();
  const [records, setRecords] = useState([]);
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('home');
  const [editingRecord, setEditingRecord] = useState(null);
  const [isFormVisible, setIsFormVisible] = useState(false);
  const [feedback, setFeedback] = useState(null);

  // Services tab filter & sort state
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [sortBy, setSortBy] = useState(DEFAULT_SETTINGS.defaultSort);

  useEffect(() => {
    let isMounted = true;

    async function fetchInitialData() {
      try {
        const [savedRecords, savedSettings] = await Promise.all([
          loadSubscriptions(),
          loadSettings(),
        ]);
        if (isMounted) {
          setRecords(savedRecords);
          setSettings(savedSettings);
          setSortBy(savedSettings.defaultSort || DEFAULT_SETTINGS.defaultSort);
        }
      } catch (error) {
        if (isMounted) {
          setFeedback({
            type: 'error',
            message: error.message || 'Unable to load saved records.',
          });
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    fetchInitialData();

    return () => {
      isMounted = false;
    };
  }, []);

  const summary = useMemo(
    () => calculateSummary(records, new Date(), settings.alertWindowDays),
    [records, settings.alertWindowDays],
  );

  const urgentRecords = useMemo(() => {
    const urgentOnly = records.filter(
      (item) =>
        getAlertStatus(item.renewalDate, new Date(), settings.alertWindowDays)
          .isUrgent,
    );
    return sortSubscriptions(urgentOnly, 'date_asc');
  }, [records, settings.alertWindowDays]);

  const filteredAndSortedRecords = useMemo(() => {
    const filtered = filterSubscriptions(records, {
      searchQuery,
      filterType,
      alertWindowDays: settings.alertWindowDays,
    });
    return sortSubscriptions(filtered, sortBy);
  }, [records, searchQuery, filterType, sortBy, settings.alertWindowDays]);

  const handleToggleForm = () => {
    if (isFormVisible) {
      setIsFormVisible(false);
      setEditingRecord(null);
    } else {
      setEditingRecord(null);
      setIsFormVisible(true);
    }
  };

  const handleSelectTab = (tabKey) => {
    setActiveTab(tabKey);
    if (isFormVisible) {
      setIsFormVisible(false);
      setEditingRecord(null);
    }
  };

  const handleSaveRecord = async (formData) => {
    const nowIso = new Date().toISOString();

    if (editingRecord) {
      const updatedRecord = {
        ...editingRecord,
        ...formData,
        id: editingRecord.id,
        updatedAt: nowIso,
      };
      const nextRecords = records.map((item) =>
        item.id === updatedRecord.id ? updatedRecord : item,
      );

      try {
        await saveSubscriptions(nextRecords);
        setRecords(nextRecords);
        setEditingRecord(null);
        setIsFormVisible(false);
        setFeedback({
          type: 'success',
          message: `Updated "${updatedRecord.serviceName}".`,
        });
        return true;
      } catch (error) {
        setFeedback({
          type: 'error',
          message: error.message || 'Failed to update record in storage.',
        });
        return false;
      }
    }

    const newRecord = {
      id: generateRecordId(),
      ...formData,
      updatedAt: nowIso,
    };
    const nextRecords = [newRecord, ...records];

    try {
      await saveSubscriptions(nextRecords);
      setRecords(nextRecords);
      setIsFormVisible(false);
      setFeedback({
        type: 'success',
        message: `Added "${newRecord.serviceName}" to your alerts.`,
      });
      return true;
    } catch (error) {
      setFeedback({
        type: 'error',
        message: error.message || 'Failed to save new record to storage.',
      });
      return false;
    }
  };

  const handleEditPress = (record) => {
    setEditingRecord(record);
    setIsFormVisible(true);
    setFeedback(null);
  };

  const handleCancelEdit = () => {
    setEditingRecord(null);
    setIsFormVisible(false);
    setFeedback({
      type: 'info',
      message: 'Edit canceled.',
    });
  };

  const handleDeletePress = (record) => {
    Alert.alert(
      'Confirm Deletion',
      `Are you sure you want to delete "${record.serviceName}"? This action cannot be undone.`,
      [
        {
          text: 'Cancel',
          style: 'cancel',
          onPress: () => {
            setFeedback({
              type: 'info',
              message: 'Deletion canceled.',
            });
          },
        },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            const nextRecords = records.filter((item) => item.id !== record.id);
            try {
              await saveSubscriptions(nextRecords);
              setRecords(nextRecords);
              if (editingRecord && editingRecord.id === record.id) {
                setEditingRecord(null);
                setIsFormVisible(false);
              }
              setFeedback({
                type: 'success',
                message: `Deleted "${record.serviceName}".`,
              });
            } catch (error) {
              setFeedback({
                type: 'error',
                message: error.message || 'Failed to delete record from storage.',
              });
            }
          },
        },
      ],
    );
  };

  const handleUpdateSettings = async (partialUpdate) => {
    const nextSettings = { ...settings, ...partialUpdate };
    try {
      const persisted = await saveSettings(nextSettings);
      setSettings(persisted);
      if (partialUpdate.defaultSort) {
        setSortBy(partialUpdate.defaultSort);
      }
      setFeedback({
        type: 'success',
        message: 'Preferences saved.',
      });
    } catch (error) {
      setFeedback({
        type: 'error',
        message: error.message || 'Failed to save preferences.',
      });
    }
  };

  const handleLoadSampleData = async () => {
    const samples = buildSampleRecords();
    const nextRecords = [...samples, ...records];
    try {
      await saveSubscriptions(nextRecords);
      setRecords(nextRecords);
      setActiveTab('services');
      setFeedback({
        type: 'success',
        message: 'Loaded 5 sample records into storage.',
      });
    } catch (error) {
      setFeedback({
        type: 'error',
        message: error.message || 'Failed to load sample records.',
      });
    }
  };

  const handleClearAllRecords = () => {
    Alert.alert(
      'Clear All Records',
      'Are you sure you want to remove all saved subscriptions and free trials?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
          onPress: () => {
            setFeedback({
              type: 'info',
              message: 'Clear all canceled.',
            });
          },
        },
        {
          text: 'Clear All',
          style: 'destructive',
          onPress: async () => {
            try {
              await saveSubscriptions([]);
              setRecords([]);
              setEditingRecord(null);
              setIsFormVisible(false);
              setFeedback({
                type: 'success',
                message: 'All saved records cleared.',
              });
            } catch (error) {
              setFeedback({
                type: 'error',
                message: error.message || 'Failed to clear records.',
              });
            }
          },
        },
      ],
    );
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setFilterType('all');
    setSortBy(settings.defaultSort || 'date_asc');
  };

  const headerSubtitle = isFormVisible
    ? editingRecord
      ? 'Edit Subscription / Trial'
      : 'Add Subscription / Trial'
    : activeTab === 'home'
    ? 'Dashboard & Urgent Alerts'
    : activeTab === 'services'
    ? 'Search, Filter & Sort Services'
    : 'Preferences & Data Management';

  return (
    <KeyboardAvoidingView
      style={[
        styles.screen,
        {
          paddingBottom: insets.bottom,
        },
      ]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      {/* Top App Header */}
      <View style={[styles.header, { paddingTop: insets.top + 14 }]}>
        <View style={styles.headerTextBlock}>
          <Text style={styles.appTitle}>SubAlert</Text>
          <Text style={styles.appSubtitle}>{headerSubtitle}</Text>
        </View>
        <Pressable
          onPress={handleToggleForm}
          style={({ pressed }) => [
            styles.toggleButton,
            isFormVisible && styles.toggleButtonActive,
            pressed && styles.pressed,
          ]}
          accessibilityRole="button"
        >
          <Text style={styles.toggleButtonText}>
            {isFormVisible ? 'Back' : '+ Add New'}
          </Text>
        </Pressable>
      </View>

      {/* Main Content Area */}
      <View style={styles.content}>
        <FeedbackBanner
          feedback={feedback}
          onDismiss={() => setFeedback(null)}
        />

        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#2563EB" />
            <Text style={styles.loadingText}>Loading saved subscriptions...</Text>
          </View>
        ) : isFormVisible ? (
          <ScrollView
            style={styles.formScroll}
            contentContainerStyle={styles.formScrollContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <SubscriptionForm
              editingRecord={editingRecord}
              defaultPlanType={settings.defaultPlanType}
              onSubmit={handleSaveRecord}
              onCancelEdit={handleCancelEdit}
              onValidationError={(message) =>
                setFeedback({ type: 'error', message })
              }
            />
          </ScrollView>
        ) : activeTab === 'home' ? (
          <HomeDashboard
            summary={summary}
            urgentRecords={urgentRecords}
            alertWindowDays={settings.alertWindowDays}
            editingRecordId={editingRecord ? editingRecord.id : null}
            onEdit={handleEditPress}
            onDelete={handleDeletePress}
            onOpenServices={() => setActiveTab('services')}
            onOpenAdd={handleToggleForm}
          />
        ) : activeTab === 'services' ? (
          <ServicesListPanel
            records={filteredAndSortedRecords}
            totalCount={records.length}
            searchQuery={searchQuery}
            onChangeSearch={setSearchQuery}
            filterType={filterType}
            onChangeFilter={setFilterType}
            sortBy={sortBy}
            onChangeSort={setSortBy}
            alertWindowDays={settings.alertWindowDays}
            editingRecordId={editingRecord ? editingRecord.id : null}
            onEdit={handleEditPress}
            onDelete={handleDeletePress}
            onResetFilters={handleResetFilters}
          />
        ) : (
          <SettingsPanel
            settings={settings}
            totalCount={records.length}
            onUpdateSettings={handleUpdateSettings}
            onLoadSampleData={handleLoadSampleData}
            onClearAllRecords={handleClearAllRecords}
          />
        )}
      </View>

      {/* Bottom Navigation Bar */}
      <BottomNavBar
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
        totalCount={records.length}
        urgentCount={summary.urgentCount}
      />
    </KeyboardAvoidingView>
  );
}

function App() {
  return (
    <SafeAreaProvider>
      <StatusBar barStyle="light-content" backgroundColor="#0F172A" />
      <SubAlertScreen />
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#F1F5F9',
  },
  header: {
    backgroundColor: '#0F172A',
    paddingHorizontal: 16,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  headerTextBlock: {
    flex: 1,
  },
  appTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: 0.3,
  },
  appSubtitle: {
    fontSize: 12,
    color: '#94A3B8',
    marginTop: 2,
  },
  toggleButton: {
    backgroundColor: '#2563EB',
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 10,
  },
  toggleButtonActive: {
    backgroundColor: '#475569',
  },
  toggleButtonText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  content: {
    flex: 1,
    paddingHorizontal: 16,
    paddingTop: 14,
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  loadingText: {
    fontSize: 14,
    color: '#475569',
    fontWeight: '600',
  },
  formScroll: {
    flex: 1,
  },
  formScrollContent: {
    paddingBottom: 24,
  },
  pressed: {
    opacity: 0.75,
  },
});

export default App;
