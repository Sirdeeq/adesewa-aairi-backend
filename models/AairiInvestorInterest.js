const mongoose = require('mongoose');

const aairiInvestorInterestSchema = new mongoose.Schema(
  {
    registrationCode: { type: String, required: true, unique: true, index: true },
    fullName: { type: String, required: true, trim: true, maxlength: 120 },
    organisation: { type: String, required: true, trim: true, maxlength: 150 },
    role: { type: String, default: null, trim: true, maxlength: 120 },
    email: { type: String, required: true, trim: true, lowercase: true, maxlength: 190, index: true },
    phone: { type: String, default: null, trim: true, maxlength: 40 },
    investorType: { type: String, required: true, trim: true, maxlength: 120 },
    forumInterest: { type: [String], required: true },
    focusValueChains: { type: [String], default: [] },
    ticketSizeRange: { type: String, default: null, trim: true, maxlength: 80 },
    notes: { type: String, default: null, trim: true, maxlength: 2000 },
    consentAt: { type: Date, default: Date.now },
  },
  { timestamps: true, collection: 'aairi_investor_interests' }
);

module.exports = mongoose.model('AairiInvestorInterest', aairiInvestorInterestSchema);
