const mongoose = require('mongoose');

const aairiApplicationSchema = new mongoose.Schema(
  {
    referenceNumber: { type: String, required: true, unique: true, index: true },
    applicantEmail: { type: String, required: true, trim: true, lowercase: true, maxlength: 190, index: true },
    enterpriseName: { type: String, required: true, trim: true, maxlength: 180 },
    countryOfOperation: { type: String, required: true, trim: true, maxlength: 100 },
    primaryValueChain: { type: String, required: true, trim: true, maxlength: 150 },
    payload: { type: mongoose.Schema.Types.Mixed, required: true },
    status: { type: String, required: true, default: 'received', maxlength: 40 },
    consentAt: { type: Date, default: Date.now },
  },
  { timestamps: true, collection: 'aairi_applications' }
);

module.exports = mongoose.model('AairiApplication', aairiApplicationSchema);
