const MS_PER_DAY = 24 * 60 * 60 * 1000;

export const SORT_OPTIONS = [
  { key: 'date_asc', label: 'Soonest Date' },
  { key: 'cost_desc', label: 'Highest Cost' },
  { key: 'cost_asc', label: 'Lowest Cost' },
  { key: 'name_asc', label: 'Name (A-Z)' },
];

export const FILTER_OPTIONS = [
  { key: 'all', label: 'All' },
  { key: 'urgent', label: 'Urgent' },
  { key: 'Free Trial', label: 'Free Trials' },
  { key: 'Subscription', label: 'Subscriptions' },
];

/**
 * Parses a strict YYYY-MM-DD string into a local midnight Date object.
 * Returns null if the string is invalid.
 */
export function parseLocalDate(dateString) {
  if (typeof dateString !== 'string') {
    return null;
  }

  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateString.trim());
  if (!match) {
    return null;
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(year, month - 1, day);

  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return null;
  }

  return date;
}

/**
 * Formats a local Date offset from today as YYYY-MM-DD.
 */
export function formatLocalDateOffset(offsetDays = 0, referenceDate = new Date()) {
  const target = new Date(
    referenceDate.getFullYear(),
    referenceDate.getMonth(),
    referenceDate.getDate() + offsetDays,
  );
  const year = target.getFullYear();
  const month = String(target.getMonth() + 1).padStart(2, '0');
  const day = String(target.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Computes days remaining and alert badge metadata using local midnight dates
 * to prevent UTC timezone off-by-one errors.
 */
export function getAlertStatus(
  dateString,
  referenceDate = new Date(),
  alertWindowDays = 7,
) {
  const targetDate = parseLocalDate(dateString);
  if (!targetDate) {
    return {
      daysLeft: 9999,
      level: 'unknown',
      label: 'Invalid Date',
      backgroundColor: '#E5E7EB',
      textColor: '#374151',
      borderColor: '#D1D5DB',
      isUrgent: false,
    };
  }

  const todayMidnight = new Date(
    referenceDate.getFullYear(),
    referenceDate.getMonth(),
    referenceDate.getDate(),
  );

  const daysLeft = Math.round(
    (targetDate.getTime() - todayMidnight.getTime()) / MS_PER_DAY,
  );
  const windowLimit = Number(alertWindowDays) > 0 ? Number(alertWindowDays) : 7;

  if (daysLeft < 0) {
    const overdueDays = Math.abs(daysLeft);
    return {
      daysLeft,
      level: 'overdue',
      label: `Overdue (${overdueDays} ${overdueDays === 1 ? 'day' : 'days'} ago)`,
      backgroundColor: '#FEE2E2',
      textColor: '#B91C1C',
      borderColor: '#FCA5A5',
      isUrgent: true,
    };
  }

  if (daysLeft === 0) {
    return {
      daysLeft,
      level: 'today',
      label: 'Expires / Due Today!',
      backgroundColor: '#FEE2E2',
      textColor: '#991B1B',
      borderColor: '#F87171',
      isUrgent: true,
    };
  }

  if (daysLeft >= 1 && daysLeft <= Math.min(3, windowLimit)) {
    return {
      daysLeft,
      level: 'warning',
      label: `Alert: ${daysLeft} ${daysLeft === 1 ? 'day' : 'days'} left`,
      backgroundColor: '#FFEDD5',
      textColor: '#C2410C',
      borderColor: '#FDBA74',
      isUrgent: true,
    };
  }

  if (daysLeft <= windowLimit) {
    return {
      daysLeft,
      level: 'upcoming',
      label: `Upcoming: ${daysLeft} days`,
      backgroundColor: '#FEF3C7',
      textColor: '#B45309',
      borderColor: '#FCD34D',
      isUrgent: true,
    };
  }

  return {
    daysLeft,
    level: 'active',
    label: `Active: ${daysLeft} days left`,
    backgroundColor: '#DCFCE7',
    textColor: '#15803D',
    borderColor: '#86EFAC',
    isUrgent: false,
  };
}

/**
 * Formats a numeric amount in Philippine Pesos (e.g., ₱549.00).
 */
export function formatCurrency(amount) {
  const numeric = Number(amount);
  const safeValue = Number.isFinite(numeric) && numeric >= 0 ? numeric : 0;
  const fixed = safeValue.toFixed(2);
  const [integerPart, decimalPart] = fixed.split('.');
  const formattedInteger = integerPart.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return `₱${formattedInteger}.${decimalPart}`;
}

/**
 * Calculates top-level dashboard metrics.
 * Free Trials are excluded from estimated monthly spend.
 * Yearly subscriptions are normalized by dividing by 12.
 */
export function calculateSummary(
  records,
  referenceDate = new Date(),
  alertWindowDays = 7,
) {
  const list = Array.isArray(records) ? records : [];

  let urgentCount = 0;
  let trialCount = 0;
  let paidCount = 0;
  let monthlyTotal = 0;

  for (const record of list) {
    const status = getAlertStatus(
      record.renewalDate,
      referenceDate,
      alertWindowDays,
    );
    if (status.isUrgent) {
      urgentCount += 1;
    }

    if (record.planType === 'Free Trial') {
      trialCount += 1;
    } else {
      paidCount += 1;
      const cost = Number(record.cost) || 0;
      if (record.billingCycle === 'Yearly') {
        monthlyTotal += cost / 12;
      } else if (record.billingCycle === 'Monthly') {
        monthlyTotal += cost;
      }
    }
  }

  return {
    totalCount: list.length,
    urgentCount,
    trialCount,
    paidCount,
    monthlyTotal,
    yearlyTotal: monthlyTotal * 12,
  };
}

/**
 * Returns a new sorted array according to the selected sort key.
 */
export function sortSubscriptions(records, sortBy = 'date_asc') {
  if (!Array.isArray(records)) {
    return [];
  }

  return [...records].sort((a, b) => {
    if (sortBy === 'cost_desc') {
      const diff = (Number(b.cost) || 0) - (Number(a.cost) || 0);
      if (diff !== 0) {
        return diff;
      }
    } else if (sortBy === 'cost_asc') {
      const diff = (Number(a.cost) || 0) - (Number(b.cost) || 0);
      if (diff !== 0) {
        return diff;
      }
    } else if (sortBy === 'name_asc') {
      return String(a.serviceName || '').localeCompare(
        String(b.serviceName || ''),
      );
    }

    const dateA = parseLocalDate(a.renewalDate);
    const dateB = parseLocalDate(b.renewalDate);
    if (dateA && dateB) {
      const diff = dateA.getTime() - dateB.getTime();
      if (diff !== 0) {
        return diff;
      }
    }
    return String(a.serviceName || '').localeCompare(
      String(b.serviceName || ''),
    );
  });
}

/**
 * Convenience wrapper sorting by renewalDate ascending (most urgent first).
 */
export function sortSubscriptionsByUrgency(records) {
  return sortSubscriptions(records, 'date_asc');
}

/**
 * Filters records by search query and category/urgency filter.
 */
export function filterSubscriptions(
  records,
  { searchQuery = '', filterType = 'all', alertWindowDays = 7 } = {},
  referenceDate = new Date(),
) {
  if (!Array.isArray(records)) {
    return [];
  }

  const query = String(searchQuery || '').trim().toLowerCase();

  return records.filter((item) => {
    if (filterType === 'urgent') {
      const status = getAlertStatus(
        item.renewalDate,
        referenceDate,
        alertWindowDays,
      );
      if (!status.isUrgent) {
        return false;
      }
    } else if (filterType === 'Free Trial' || filterType === 'Subscription') {
      if (item.planType !== filterType) {
        return false;
      }
    }

    if (query) {
      const nameMatch = String(item.serviceName || '')
        .toLowerCase()
        .includes(query);
      const notesMatch = String(item.notes || '')
        .toLowerCase()
        .includes(query);
      if (!nameMatch && !notesMatch) {
        return false;
      }
    }

    return true;
  });
}
