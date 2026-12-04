const { z } = require('zod');
const authService = require('../../services/auth/authService');
const adminUserRepository = require('../../repositories/admin/adminUserRepository');
const { sendSuccess, sendError } = require('../../utils/response');

const inviteSchema = z.object({
  email: z.string().trim().email().max(190),
  fullName: z.string().trim().min(2).max(120),
  roleSlugs: z.array(z.string().trim().min(2).max(80)).min(1),
});

const rolesSchema = z.object({
  roleSlugs: z.array(z.string().trim().min(2).max(80)).min(1),
});

async function listUsers(req, res, next) {
  try {
    const users = await adminUserRepository.listUsers();
    return sendSuccess(res, 200, { users });
  } catch (err) {
    return next(err);
  }
}

async function listRoles(req, res, next) {
  try {
    const roles = await adminUserRepository.listRoles();
    return sendSuccess(res, 200, { roles });
  } catch (err) {
    return next(err);
  }
}

async function invite(req, res, next) {
  try {
    const parsed = inviteSchema.safeParse(req.body);
    if (!parsed.success) {
      return sendError(res, 422, 'VALIDATION_ERROR', 'One or more fields failed validation.');
    }
    const result = await authService.inviteUser(parsed.data, req.admin, req.requestId);
    return sendSuccess(res, 201, result);
  } catch (err) {
    return next(err);
  }
}

async function deactivate(req, res, next) {
  try {
    await authService.deactivateUser(req.params.id, req.admin, req.requestId);
    return sendSuccess(res, 200, { deactivated: true });
  } catch (err) {
    return next(err);
  }
}

async function revokeSessions(req, res, next) {
  try {
    await authService.revokeSessions(req.params.id, req.admin, req.requestId);
    return sendSuccess(res, 200, { revoked: true });
  } catch (err) {
    return next(err);
  }
}

async function assignRoles(req, res, next) {
  try {
    const parsed = rolesSchema.safeParse(req.body);
    if (!parsed.success) {
      return sendError(res, 422, 'VALIDATION_ERROR', 'One or more fields failed validation.');
    }
    await authService.replaceRoles(req.params.id, parsed.data.roleSlugs, req.admin, req.requestId);
    return sendSuccess(res, 200, { updated: true });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  listUsers,
  listRoles,
  invite,
  deactivate,
  revokeSessions,
  assignRoles,
};
