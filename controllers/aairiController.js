const AairiContactEnquiry = require('../models/AairiContactEnquiry');
const AairiSponsorshipEnquiry = require('../models/AairiSponsorshipEnquiry');
const AairiInvestorInterest = require('../models/AairiInvestorInterest');
const AairiApplication = require('../models/AairiApplication');
const { sendSuccess, sendError } = require('../utils/response');
const { generateReferenceCode, hashIp } = require('../utils/codeGenerator');

async function submitAairiContact(req, res, next) {
  try {
    const { fullName, organisation = null, email, category, message } = req.validatedBody;
    const enquiryCode = generateReferenceCode('ENQ');
    const ipHash = hashIp(req.ip);

    const doc = await AairiContactEnquiry.create({
      enquiryCode,
      fullName,
      organisation: organisation || null,
      email,
      category,
      message,
      ipHash,
    });

    return sendSuccess(res, 201, {
      enquiryId: doc.enquiryCode,
      receivedAt: doc.createdAt.toISOString(),
    });
  } catch (err) {
    return next(err);
  }
}

async function submitSponsorship(req, res, next) {
  try {
    const {
      fullName,
      organisation,
      email,
      focusArea,
      requestProspectus = true,
      message,
    } = req.validatedBody;

    const sponsorshipCode = generateReferenceCode('SPN');
    const ipHash = hashIp(req.ip);

    const doc = await AairiSponsorshipEnquiry.create({
      sponsorshipCode,
      fullName,
      organisation,
      email,
      focusArea,
      requestProspectus: Boolean(requestProspectus),
      message,
      ipHash,
    });

    return sendSuccess(res, 201, {
      sponsorshipId: doc.sponsorshipCode,
      receivedAt: doc.createdAt.toISOString(),
    });
  } catch (err) {
    return next(err);
  }
}

async function submitInvestorInterest(req, res, next) {
  try {
    const {
      fullName,
      organisation,
      role = null,
      email,
      phone = null,
      investorType,
      forumInterest,
      focusValueChains = [],
      ticketSizeRange = null,
      notes = null,
    } = req.validatedBody;

    const registrationCode = generateReferenceCode('INV');

    const doc = await AairiInvestorInterest.create({
      registrationCode,
      fullName,
      organisation,
      role: role || null,
      email,
      phone: phone || null,
      investorType,
      forumInterest,
      focusValueChains,
      ticketSizeRange: ticketSizeRange || null,
      notes: notes || null,
    });

    return sendSuccess(res, 201, {
      investorRegistrationId: doc.registrationCode,
      receivedAt: doc.createdAt.toISOString(),
    });
  } catch (err) {
    return next(err);
  }
}

async function submitApplication(req, res, next) {
  try {
    const payload = req.validatedBody;
    const referenceNumber = generateReferenceCode('AAIRI');

    const doc = await AairiApplication.create({
      referenceNumber,
      applicantEmail: payload.personalInfo.email,
      enterpriseName: payload.businessInfo.enterpriseName,
      countryOfOperation: payload.businessInfo.countryOfOperation,
      primaryValueChain: payload.valueChain.primaryValueChain,
      payload,
      status: 'received',
    });

    return sendSuccess(res, 201, {
      referenceNumber: doc.referenceNumber,
      status: doc.status,
      submittedAt: doc.createdAt.toISOString(),
    });
  } catch (err) {
    return next(err);
  }
}

async function getApplicationStatus(req, res, next) {
  try {
    const { referenceNumber } = req.params;
    const { email } = req.query;

    if (!email || typeof email !== 'string') {
      return sendError(res, 422, 'VALIDATION_ERROR', 'Query parameter email is required.', {
        email: 'Please provide the applicant email address.',
      });
    }

    const doc = await AairiApplication.findOne({
      referenceNumber,
      applicantEmail: email.trim().toLowerCase(),
    })
      .select('referenceNumber status updatedAt')
      .lean();

    if (!doc) {
      return sendError(res, 404, 'APPLICATION_NOT_FOUND', 'No application matched that reference number and email.');
    }

    return sendSuccess(res, 200, {
      referenceNumber: doc.referenceNumber,
      status: doc.status,
      updatedAt: doc.updatedAt,
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  submitAairiContact,
  submitSponsorship,
  submitInvestorInterest,
  submitApplication,
  getApplicationStatus,
};
