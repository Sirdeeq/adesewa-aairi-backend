const mongoose = require('mongoose');

const aclAairiEoiSchema = new mongoose.Schema(
  {
    eoiCode: { type: String, required: true, unique: true, index: true },
    fullName: { type: String, required: true, trim: true, maxlength: 120 },
    agribusinessName: { type: String, required: true, trim: true, maxlength: 150 },
    valueChainFocus: { type: String, required: true, trim: true, maxlength: 180 },
    email: { type: String, required: true, trim: true, lowercase: true, maxlength: 190, index: true },
    phoneNumber: { type: String, required: true, trim: true, maxlength: 40 },
    stateOrLocation: { type: String, required: true, trim: true, maxlength: 120 },
    ipHash: { type: String, default: null },
  },
  { timestamps: true, collection: 'acl_aairi_eoi' }
);

module.exports = mongoose.model('AclAairiEoi', aclAairiEoiSchema);
