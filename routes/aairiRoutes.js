const express = require('express');
const { z } = require('zod');
const {
  submitAairiContact,
  submitSponsorship,
  submitInvestorInterest,
  submitApplication,
  getApplicationStatus,
} = require('../controllers/aairiController');
const { validateBody } = require('../middleware/validate');
const { formRateLimiter, applicationRateLimiter } = require('../middleware/rateLimiter');

const router = express.Router();

const aairiContactSchema = z.object({
  fullName: z.string().trim().min(2, 'Full name must be at least 2 characters').max(120),
  organisation: z.string().trim().max(150).optional().or(z.literal('')),
  email: z.string().trim().email('Please provide a valid email address').max(190),
  category: z.enum([
    'Agribusiness application',
    'Bootcamp enquiry',
    'Investor enquiry',
    'Awards and recognition',
    'Sponsorship',
    'Strategic partnership',
    'Media enquiry',
    'General enquiry',
  ]),
  message: z.string().trim().min(15, 'Message must be at least 15 characters').max(4000),
  captchaToken: z.string().optional(),
});

const sponsorshipSchema = z.object({
  fullName: z.string().trim().min(2, 'Full name must be at least 2 characters').max(120),
  organisation: z.string().trim().min(2, 'Organisation is required').max(150),
  email: z.string().trim().email('Please provide a valid email address').max(190),
  focusArea: z.enum([
    'Programme & Bootcamp Support',
    'Awards & Recognition Conference',
    'Botswana Pre-Investors Forum',
    'Toronto Follow-Up Forum',
    'General Programme Sponsorship',
  ]),
  requestProspectus: z.boolean().optional().default(true),
  message: z.string().trim().min(15, 'Message must be at least 15 characters').max(4000),
  captchaToken: z.string().optional(),
});

const investorInterestSchema = z.object({
  fullName: z.string().trim().min(2).max(120),
  organisation: z.string().trim().min(2).max(150),
  role: z.string().trim().max(120).optional().or(z.literal('')),
  email: z.string().trim().email().max(190),
  phone: z.string().trim().max(40).optional().or(z.literal('')),
  investorType: z.enum([
    'Impact Investor',
    'Development Finance Institution (DFI)',
    'Financial Institution',
    'Agricultural Investment Fund',
    'Institutional Investor',
    'Private / HNW Investor',
    'International Business Network',
  ]),
  forumInterest: z
    .array(z.enum(['Botswana Forum', 'Toronto Forum', 'Virtual Deal Pipeline']))
    .min(1, 'Select at least one forum of interest'),
  focusValueChains: z.array(z.string().trim()).optional(),
  ticketSizeRange: z.string().trim().max(80).optional().or(z.literal('')),
  notes: z.string().trim().max(2000).optional().or(z.literal('')),
  consentToContact: z.literal(true, {
    errorMap: () => ({ message: 'Consent to contact is required' }),
  }),
  captchaToken: z.string().optional(),
});

const applicationSchema = z.object({
  personalInfo: z.object({
    fullName: z.string().trim().min(2).max(120),
    roleTitle: z.string().trim().min(2).max(120),
    email: z.string().trim().email().max(190),
    phone: z.string().trim().min(6).max(40),
    countryOfResidence: z.string().trim().min(2).max(100),
    inclusiveGroupFlags: z.array(z.string()).optional(),
  }),
  businessInfo: z.object({
    enterpriseName: z.string().trim().min(2).max(180),
    countryOfOperation: z.string().trim().min(2).max(100),
    yearsInOperation: z.number().nonnegative(),
    isLegallyRegistered: z.boolean(),
    registrationNumber: z.string().trim().max(80).optional().or(z.literal('')),
    websiteOrSocial: z.string().trim().max(255).optional().or(z.literal('')),
  }),
  valueChain: z.object({
    primaryValueChain: z.string().trim().min(2).max(150),
    secondaryValueChains: z.array(z.string()).optional(),
  }),
  developmentAndInvestment: z.object({
    businessStage: z.string().trim().min(2).max(120),
    annualRevenueBand: z.string().trim().min(2).max(80),
    scalabilitySummary: z.string().trim().min(10).max(2000),
    marketPotentialSummary: z.string().trim().min(10).max(2000),
    capitalNeededUsd: z.number().nonnegative().optional().default(0),
    readinessNeeds: z.array(z.string()).optional(),
  }),
  socialAndEnvironmentalImpact: z.object({
    womenYouthPwdRetireeImpact: z.string().trim().min(5).max(2000),
    environmentalSustainability: z.string().trim().min(5).max(2000),
  }),
  supportingDocuments: z
    .array(
      z.object({
        documentType: z.string(),
        fileKey: z.string(),
        fileName: z.string(),
      })
    )
    .optional(),
  consent: z.object({
    accurateInformationDeclared: z.literal(true),
    privacyPolicyAccepted: z.literal(true),
    bootcampFeeAcknowledged: z.literal(true),
  }),
  captchaToken: z.string().optional(),
});

router.post('/contact', formRateLimiter, validateBody(aairiContactSchema), submitAairiContact);
router.post('/sponsorship', formRateLimiter, validateBody(sponsorshipSchema), submitSponsorship);
router.post('/investors/interest', formRateLimiter, validateBody(investorInterestSchema), submitInvestorInterest);
router.post('/applications', applicationRateLimiter, validateBody(applicationSchema), submitApplication);
router.get('/applications/:referenceNumber/status', getApplicationStatus);

module.exports = router;
