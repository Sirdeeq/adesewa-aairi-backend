const mongoose = require('mongoose');

const aairiContactEnquirySchema = new mongoose.Schema(
  {
    enquiryCode: { type: String, required: true, unique: true, index: true },
    fullName: { type: String, required: true, trim: true, maxlength: 120 },
    organisation: { type: String, default: null, trim: true, maxlength: 150 },
    email: { type: String, required: true, trim: true, lowercase: true, maxlength: 190, index: true },
    category: { type: String, required: true, trim: true, maxlength: 100 },
    message: { type: String, required: true, trim: true, maxlength: 4000 },
    ipHash: { type: String, default: null },
  },
  { timestamps: true, collection: 'aairi_contact_enquiries' }
);

module.exports = mongoose.model('AairiContactEnquiry', aairiContactEnquirySchema);
