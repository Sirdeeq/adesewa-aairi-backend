-- Development-only sample seed data (NEVER run against production).
-- Safe to re-run using INSERT IGNORE.

INSERT IGNORE INTO acl_contact_inquiries (
  inquiry_code, full_name, email, phone_number, organization, state_or_location, category, message, consent_given
) VALUES (
  'ACL-INQ-2026-90001',
  'Test Applicant',
  'test-acl@example.test',
  '+2348000000000',
  'Sample Agribusiness Ltd',
  'Oyo State',
  'Agribusiness Support',
  'Development seed inquiry for local testing only.',
  1
);

INSERT IGNORE INTO aairi_applications (
  reference_number, applicant_email, enterprise_name, country_of_operation, primary_value_chain, capital_needed_usd, payload, status
) VALUES (
  'AAIRI-2026-90001',
  'applicant@example.test',
  'Sample Agro Processing Ltd',
  'Nigeria',
  'Cassava Processing',
  50000.00,
  JSON_OBJECT(
    'personalInfo', JSON_OBJECT('fullName', 'Test Founder', 'roleTitle', 'CEO', 'email', 'applicant@example.test', 'phone', '+2348000000001', 'countryOfResidence', 'Nigeria'),
    'businessInfo', JSON_OBJECT('enterpriseName', 'Sample Agro Processing Ltd', 'countryOfOperation', 'Nigeria', 'yearsInOperation', 3, 'isLegallyRegistered', true),
    'valueChain', JSON_OBJECT('primaryValueChain', 'Cassava Processing', 'secondaryValueChains', JSON_ARRAY()),
    'developmentAndInvestment', JSON_OBJECT('businessStage', 'Growth', 'annualRevenueBand', '$50k-$250k', 'scalabilitySummary', 'Expanding regional processing capacity.', 'marketPotentialSummary', 'Strong domestic demand.', 'capitalNeededUsd', 50000),
    'socialAndEnvironmentalImpact', JSON_OBJECT('womenYouthPwdRetireeImpact', '60% women smallholder suppliers.', 'environmentalSustainability', 'Solar-assisted drying.'),
    'consent', JSON_OBJECT('accurateInformationDeclared', true, 'privacyPolicyAccepted', true, 'bootcampFeeAcknowledged', true)
  ),
  'received'
);
