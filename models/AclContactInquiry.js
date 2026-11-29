const mongoose = require('mongoose');

const aclContactInquirySchema = new mongoose.Schema(
  {
    inquiryCode: { type: String, required: true, unique: true, index: true },
    fullName: { type: String, required: true, trim: true, maxlength: 120 },
    email: { type: String, required: true, trim: true, lowercase: true, maxlength: 190, index: true },
    phoneNumber: { type: String, required: true, trim: true, maxlength: 40 },
    organization: { type: String, default: null, trim: true, maxlength: 150 },
    stateOrLocation: { type: String, default: null, trim: true, maxlength: 120 },
    category: { type: String, required: true, trim: true, maxlength: 100 },
    message: { type: String, required: true, trim: true, maxlength: 4000 },
    consentGiven: { type: Boolean, required: true, default: true },
    ipHash: { type: String, default: null },
  },
  { timestamps: true, collection: 'acl_contact_inquiries' }
);

module.exports = mongoose.model('AclContactInquiry', aclContactInquirySchema);
