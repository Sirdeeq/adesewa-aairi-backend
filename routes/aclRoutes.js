const express = require('express');
const { z } = require('zod');
const { submitAclContact, submitAclAairiEoi } = require('../controllers/aclController');
const { validateBody } = require('../middleware/validate');
const { formRateLimiter } = require('../middleware/rateLimiter');

const router = express.Router();

const aclContactSchema = z.object({
  fullName: z.string().trim().min(2, 'Full name must be at least 2 characters').max(120),
  email: z.string().trim().email('Please provide a valid email address').max(190),
  phoneNumber: z.string().trim().min(8, 'Please provide a valid telephone number').max(40),
  organization: z.string().trim().max(150).optional().or(z.literal('')),
  stateOrLocation: z.string().trim().max(120).optional().or(z.literal('')),
  category: z.string().trim().min(1, 'Please select an inquiry category').max(100),
  message: z.string().trim().min(10, 'Message must be at least 10 characters').max(4000),
  consentGiven: z.literal(true, {
    errorMap: () => ({ message: 'Consent must be granted to process this inquiry' }),
  }),
});

const aclAairiEoiSchema = z.object({
  fullName: z.string().trim().min(2, 'Contact full name is required').max(120),
  agribusinessName: z.string().trim().min(2, 'Agribusiness / farm name is required').max(150),
  valueChainFocus: z.string().trim().min(2, 'Value chain focus is required').max(180),
  email: z.string().trim().email('Please provide a valid email address').max(190),
  phoneNumber: z.string().trim().min(8, 'Please provide a valid telephone number').max(40),
  stateOrLocation: z.string().trim().min(2, 'State / operating location is required').max(120),
});

router.post('/contact', formRateLimiter, validateBody(aclContactSchema), submitAclContact);
router.post('/aairi-eoi', formRateLimiter, validateBody(aclAairiEoiSchema), submitAclAairiEoi);

module.exports = router;
