const aairiApplicationRepository = require('../../repositories/aairiApplicationRepository');
const aairiContactRepository = require('../../repositories/aairiContactRepository');
const aairiInvestorRepository = require('../../repositories/aairiInvestorRepository');
const aairiSponsorshipRepository = require('../../repositories/aairiSponsorshipRepository');
const paymentRepos = require('../../repositories/paymentRepositories');
const { sendSuccess, sendError } = require('../../utils/response');

const STATUSES = ['received', 'under_review', 'shortlisted', 'not_selected'];

async function listApplications(req, res, next) {
  try {
    return sendSuccess(res, 200, await aairiApplicationRepository.list(req.query));
  } catch (err) {
    return next(err);
  }
}

async function getApplication(req, res, next) {
  try {
    const item = await aairiApplicationRepository.findById(req.params.id);
    if (!item) return sendError(res, 404, 'NOT_FOUND', 'Application was not found.');
    const invoices = await paymentRepos.listInvoicesForApplication(item.id);
    const fee = item.selectedFeeId ? await paymentRepos.findFeeById(item.selectedFeeId) : null;
    return sendSuccess(res, 200, {
      item,
      plan: fee
        ? { id: fee.id, name: fee.name, slug: fee.slug, amount: fee.amount, currency: fee.currency }
        : null,
      invoices: invoices.map((row) => ({
        invoiceNumber: row.invoice_number,
        status: row.status,
        amountDue: row.amount_due,
        amountPaid: row.amount_paid,
        currency: row.currency,
        feeName: row.fee_name,
        createdAt: row.created_at,
      })),
    });
  } catch (err) {
    return next(err);
  }
}

async function updateApplicationStatus(req, res, next) {
  try {
    const status = String(req.body.status || '');
    if (!STATUSES.includes(status)) return sendError(res, 422, 'VALIDATION_ERROR', 'Invalid application status.');
    const item = await aairiApplicationRepository.updateStatus(Number(req.params.id), status);
    if (!item) return sendError(res, 404, 'NOT_FOUND', 'Application was not found.');
    return sendSuccess(res, 200, { item });
  } catch (err) {
    return next(err);
  }
}

async function listEnquiries(req, res, next) {
  try {
    return sendSuccess(res, 200, await aairiContactRepository.list(req.query));
  } catch (err) {
    return next(err);
  }
}

async function listInvestors(req, res, next) {
  try {
    return sendSuccess(res, 200, await aairiInvestorRepository.list(req.query));
  } catch (err) {
    return next(err);
  }
}

async function listSponsorships(req, res, next) {
  try {
    return sendSuccess(res, 200, await aairiSponsorshipRepository.list(req.query));
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  listApplications,
  getApplication,
  updateApplicationStatus,
  listEnquiries,
  listInvestors,
  listSponsorships,
};
