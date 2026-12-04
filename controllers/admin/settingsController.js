const { z } = require('zod');
const systemSettingsRepository = require('../../repositories/admin/systemSettingsRepository');
const adminAuditRepository = require('../../repositories/admin/adminAuditRepository');
const { sendSuccess, sendError } = require('../../utils/response');

const patchSchema = z.object({
  organisation: z
    .object({
      name: z.string().min(2).max(200).optional(),
      shortName: z.string().min(2).max(40).optional(),
      initiator: z.string().min(2).max(200).optional(),
    })
    .optional(),
  theme: z
    .object({
      defaultTheme: z.enum(['light', 'dark', 'dark-grey']).optional(),
    })
    .optional(),
});

async function getSettings(req, res, next) {
  try {
    const settings = await systemSettingsRepository.getAllPublic();
    return sendSuccess(res, 200, { settings });
  } catch (err) {
    return next(err);
  }
}

async function updateSettings(req, res, next) {
  try {
    const parsed = patchSchema.safeParse(req.body);
    if (!parsed.success) {
      return sendError(res, 422, 'VALIDATION_ERROR', 'One or more fields failed validation.');
    }
    const current = await systemSettingsRepository.getAllPublic();
    if (parsed.data.organisation) {
      await systemSettingsRepository.upsert(
        'organisation',
        { ...current.organisation, ...parsed.data.organisation },
        req.admin.id
      );
    }
    if (parsed.data.theme) {
      await systemSettingsRepository.upsert('theme', { ...current.theme, ...parsed.data.theme }, req.admin.id);
    }
    await adminAuditRepository.create({
      actorId: req.admin.id,
      action: 'settings.update',
      resourceType: 'system_settings',
      requestId: req.requestId,
      summary: { keys: Object.keys(parsed.data) },
    });
    const settings = await systemSettingsRepository.getAllPublic();
    return sendSuccess(res, 200, { settings });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  getSettings,
  updateSettings,
};
