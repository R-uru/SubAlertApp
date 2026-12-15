import { parseLocalDate } from './dateAlerts';

export const VALID_PLAN_TYPES = ['Free Trial', 'Subscription'];
export const VALID_BILLING_CYCLES = ['Trial', 'Monthly', 'Yearly'];

/**
 * Validates form input values before creating or updating a record.
 * Returns { isValid, errors, parsedCost }.
 */
export function validateSubscriptionInput(values) {
  const errors = {};

  const serviceName = typeof values.serviceName === 'string' ? values.serviceName.trim() : '';
  if (!serviceName) {
    errors.serviceName = 'Service name is required.';
  } else if (serviceName.length > 60) {
    errors.serviceName = 'Service name must be 60 characters or fewer.';
  }

  if (!VALID_PLAN_TYPES.includes(values.planType)) {
    errors.planType = 'Plan type must be Free Trial or Subscription.';
  }

  if (!VALID_BILLING_CYCLES.includes(values.billingCycle)) {
    errors.billingCycle = 'Billing cycle must be Trial, Monthly, or Yearly.';
  }

  const rawCost =
    values.cost === undefined || values.cost === null ? '' : String(values.cost).trim();
  const parsedCost = Number(rawCost);
  if (!rawCost) {
    errors.cost = 'Cost is required (enter 0 for free trials).';
  } else if (!Number.isFinite(parsedCost) || parsedCost < 0) {
    errors.cost = 'Cost must be a valid number that is 0 or greater.';
  }

  const renewalDate = typeof values.renewalDate === 'string' ? values.renewalDate.trim() : '';
  if (!renewalDate) {
    errors.renewalDate = 'Renewal or trial end date is required.';
  } else if (!/^\d{4}-\d{2}-\d{2}$/.test(renewalDate)) {
    errors.renewalDate = 'Use YYYY-MM-DD format (for example, 2026-12-20).';
  } else if (!parseLocalDate(renewalDate)) {
    errors.renewalDate = 'Enter a real calendar date (for example, 2026-02-28).';
  }

  const notes = typeof values.notes === 'string' ? values.notes.trim() : '';
  if (notes.length > 150) {
    errors.notes = 'Notes must be 150 characters or fewer.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    parsedCost: Number.isFinite(parsedCost) ? parsedCost : 0,
  };
}
