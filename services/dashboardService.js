const { execute } = require('../setup/db');

function parseRange(query) {
  const allowed = new Set(['7d', '30d', '90d', 'all']);
  const range = allowed.has(query.range) ? query.range : '30d';
  if (range === 'all') {
    return { range, from: null, to: null, previousFrom: null, previousTo: null, days: null };
  }
  const days = range === '7d' ? 7 : range === '90d' ? 90 : 30;
  const to = new Date();
  const from = new Date(to.getTime() - days * 24 * 60 * 60 * 1000);
  const previousTo = from;
  const previousFrom = new Date(from.getTime() - days * 24 * 60 * 60 * 1000);
  return { range, from, to, previousFrom, previousTo, days };
}

function inRange(column, from, to) {
  if (!from || !to) return { sql: '1=1', params: [] };
  return { sql: `${column} >= ? AND ${column} < ?`, params: [from, to] };
}

async function count(sql, params = []) {
  const [rows] = await execute(sql, params);
  return Number(rows[0].total);
}

async function rows(sql, params = []) {
  const [result] = await execute(sql, params);
  return result;
}

function delta(current, previous) {
  if (current == null || previous == null) return null;
  if (previous === 0) return current === 0 ? 0 : null;
  return Number((((current - previous) / previous) * 100).toFixed(1));
}

async function overview(admin, query) {
  const permissions = admin.permissions || [];
  const canApps = permissions.includes('applications.read');
  const canEnquiries = permissions.includes('enquiries.read');
  const canInvestors = permissions.includes('investors.read');
  const canSponsorships = permissions.includes('sponsorships.read');
  const canAclEoi = permissions.includes('acl.eoi.read');
  const canFinance = permissions.includes('finance.read');
  const canBank = permissions.includes('bank_transfers.read');
  const canAudit = permissions.includes('audit.read');
  const { range, from, to, previousFrom, previousTo, days } = parseRange(query);
  const current = inRange('created_at', from, to);
  const previous = inRange('created_at', previousFrom, previousTo);

  const [
    totalApplications,
    previousApplications,
    applicationsToday,
    awaitingReview,
    underReview,
    shortlisted,
    notSelected,
    investorRegistrations,
    previousInvestors,
    sponsorshipEnquiries,
    contactEnquiries,
    aclEoi,
    pendingBank,
    verifiedPayments,
    failedAttempts,
  ] = await Promise.all([
    canApps ? count(`SELECT COUNT(*) AS total FROM aairi_applications WHERE ${current.sql}`, current.params) : null,
    canApps && days
      ? count(`SELECT COUNT(*) AS total FROM aairi_applications WHERE ${previous.sql}`, previous.params)
      : null,
    canApps ? count('SELECT COUNT(*) AS total FROM aairi_applications WHERE created_at >= UTC_DATE()') : null,
    canApps
      ? count(`SELECT COUNT(*) AS total FROM aairi_applications WHERE status = 'received' AND ${current.sql}`, current.params)
      : null,
    canApps
      ? count(
          `SELECT COUNT(*) AS total FROM aairi_applications WHERE status = 'under_review' AND ${current.sql}`,
          current.params
        )
      : null,
    canApps
      ? count(
          `SELECT COUNT(*) AS total FROM aairi_applications WHERE status = 'shortlisted' AND ${current.sql}`,
          current.params
        )
      : null,
    canApps
      ? count(
          `SELECT COUNT(*) AS total FROM aairi_applications WHERE status = 'not_selected' AND ${current.sql}`,
          current.params
        )
      : null,
    canInvestors ? count(`SELECT COUNT(*) AS total FROM aairi_investor_interests WHERE ${current.sql}`, current.params) : null,
    canInvestors && days
      ? count(`SELECT COUNT(*) AS total FROM aairi_investor_interests WHERE ${previous.sql}`, previous.params)
      : null,
    canSponsorships
      ? count(`SELECT COUNT(*) AS total FROM aairi_sponsorship_enquiries WHERE ${current.sql}`, current.params)
      : null,
    canEnquiries ? count(`SELECT COUNT(*) AS total FROM aairi_contact_enquiries WHERE ${current.sql}`, current.params) : null,
    canAclEoi ? count(`SELECT COUNT(*) AS total FROM acl_aairi_eoi WHERE ${current.sql}`, current.params) : null,
    canBank
      ? count(
          `SELECT COUNT(*) AS total FROM aairi_bank_transfer_submissions
           WHERE review_status IN ('awaiting_verification','under_review')`
        )
      : null,
    canFinance ? count(`SELECT COUNT(*) AS total FROM aairi_payments WHERE ${current.sql}`, current.params) : null,
    canFinance
      ? count(
          `SELECT COUNT(*) AS total FROM aairi_payment_attempts
           WHERE status IN ('failed','cancelled','rejected') AND ${current.sql}`,
          current.params
        )
      : null,
  ]);

  const [trend, statusDistribution, countries, valueChains, recentApplications, recentActivity, paymentMethods, pendingTransfers] =
    await Promise.all([
      canApps
        ? rows(
            `SELECT DATE_FORMAT(created_at, '%Y-%m-%d') AS day, COUNT(*) AS total
             FROM aairi_applications
             WHERE ${current.sql}
             GROUP BY DATE_FORMAT(created_at, '%Y-%m-%d')
             ORDER BY day ASC`,
            current.params
          )
        : [],
      canApps
        ? rows(
            `SELECT status, COUNT(*) AS total
             FROM aairi_applications
             WHERE ${current.sql}
             GROUP BY status`,
            current.params
          )
        : [],
      canApps
        ? rows(
            `SELECT country_of_operation AS label, COUNT(*) AS total
             FROM aairi_applications
             WHERE ${current.sql}
             GROUP BY country_of_operation
             ORDER BY total DESC
             LIMIT 8`,
            current.params
          )
        : [],
      canApps
        ? rows(
            `SELECT primary_value_chain AS label, COUNT(*) AS total
             FROM aairi_applications
             WHERE ${current.sql}
             GROUP BY primary_value_chain
             ORDER BY total DESC
             LIMIT 8`,
            current.params
          )
        : [],
      canApps
        ? rows(
            `SELECT id, reference_number, enterprise_name, country_of_operation, primary_value_chain, status, created_at
             FROM aairi_applications
             ORDER BY created_at DESC
             LIMIT 8`
          )
        : [],
      canAudit
        ? rows(
            `SELECT id, action, resource_type, outcome, created_at
             FROM admin_audit_logs
             ORDER BY created_at DESC
             LIMIT 8`
          )
        : [],
      canFinance
        ? rows(
            `SELECT method, COUNT(*) AS total, COALESCE(SUM(amount_received), 0) AS amount
             FROM aairi_payments
             WHERE ${current.sql}
             GROUP BY method`,
            current.params
          )
        : [],
      canBank
        ? rows(
            `SELECT s.id, p.reference AS attempt_reference, i.invoice_number, a.enterprise_name,
                    s.review_status, s.declared_amount, s.declared_currency, s.created_at
             FROM aairi_bank_transfer_submissions s
             INNER JOIN aairi_payment_attempts p ON p.id = s.attempt_id
             INNER JOIN aairi_invoices i ON i.id = p.invoice_id
             INNER JOIN aairi_applications a ON a.id = i.application_id
             WHERE s.review_status IN ('awaiting_verification','under_review')
             ORDER BY s.created_at DESC
             LIMIT 8`
          )
        : [],
    ]);

  return {
    cycle: '2026–2027',
    range,
    applications: {
      total: totalApplications,
      today: applicationsToday,
      awaitingReview,
      underReview,
      shortlisted,
      notSelected,
      changePct: delta(totalApplications, previousApplications),
    },
    investors: { total: investorRegistrations, changePct: delta(investorRegistrations, previousInvestors) },
    sponsorships: { total: sponsorshipEnquiries },
    enquiries: { contact: contactEnquiries, aclEoi },
    finance: {
      pendingBankVerifications: pendingBank,
      verifiedPayments,
      failedAttempts,
    },
    charts: {
      applicationTrend: trend.map((row) => ({ day: row.day, total: Number(row.total) })),
      statusDistribution: statusDistribution.map((row) => ({ label: row.status, total: Number(row.total) })),
      countries: countries.map((row) => ({ label: row.label, total: Number(row.total) })),
      valueChains: valueChains.map((row) => ({ label: row.label, total: Number(row.total) })),
      paymentMethods: paymentMethods.map((row) => ({
        label: row.method,
        total: Number(row.total),
        amount: Number(row.amount),
      })),
    },
    funnel: {
      received: awaitingReview,
      underReview,
      shortlisted,
    },
    recentApplications,
    pendingTransfers,
    recentActivity,
  };
}

module.exports = {
  overview,
};
