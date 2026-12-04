const { ACCESS_COOKIE } = require('../utils/cookies');
const { verifyAccessToken } = require('../services/auth/tokenService');
const adminUserRepository = require('../repositories/admin/adminUserRepository');
const { sendError } = require('../utils/response');

async function authenticate(req, res, next) {
  try {
    const token = req.cookies?.[ACCESS_COOKIE];
    if (!token) {
      return sendError(res, 401, 'UNAUTHENTICATED', 'Authentication required.');
    }

    let payload;
    try {
      payload = verifyAccessToken(token);
    } catch {
      return sendError(res, 401, 'SESSION_EXPIRED', 'Session expired.');
    }

    const user = await adminUserRepository.findById(payload.sub);
    if (!user || user.status !== 'active') {
      return sendError(res, 401, 'SESSION_EXPIRED', 'Session expired.');
    }

    const [roles, permissions] = await Promise.all([
      adminUserRepository.getRolesForUser(user.id),
      adminUserRepository.getPermissionsForUser(user.id),
    ]);

    req.admin = {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      status: user.status,
      mustChangePassword: user.mustChangePassword,
      roles,
      permissions,
    };
    return next();
  } catch (err) {
    return next(err);
  }
}

module.exports = authenticate;
