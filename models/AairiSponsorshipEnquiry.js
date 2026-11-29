const mongoose = require('mongoose');

const aairiSponsorshipEnquirySchema = new mongoose.Schema(
  {
    sponsorshipCode: { type: String, required: true, unique: true, index: true },
    fullName: { type: String, required: true, trim: true, maxlength: 120 },
    organisation: { type: String, required: true, trim: true, maxlength: 150 },
    email: { type: String, required: true, trim: true, lowercase: true, maxlength: 190, index: true },
    focusArea: { type: String, required: true, trim: true, maxlength: 120 },
    requestProspectus: { type: Boolean, required: true, default: true },
    message: { type: String, required: true, trim: true, maxlength: 4000 },
    ipHash: { type: String, default: null },
  },
  { timestamps: true, collection: 'aairi_sponsorship_enquiries' }
);

module.exports = mongoose.model('AairiSponsorshipEnquiry', aairiSponsorshipEnquirySchema);
