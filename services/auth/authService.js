const env = require('../../setup/env');
const { hashIp, sha256, randomToken } = require('../../utils/cryptoHash');
const { hashPassword, verifyPassword, assertPasswordPolicy } = require('./passwordService');
const { signAccessToken } = require('./tokenService');
const adminUserRepository = require('../../repositories/admin/adminUserRepository');
const adminSessionRepository = require('../../repositories/admin/adminSessionRepository');
const adminAuthTokenRepository = require('../../repositories/admin/adminAuthTokenRepository');
const adminAuditRepository = require('../../repositories/admin/adminAuditRepository');
const { withTransaction } = require('../../setup/db');

const GENERIC_AUTH_ERROR = 'Invalid email or password.';

function addMs(ms) {
  return new Date(Date.now() + ms);
}

function publicUser(user, roles, permissions) {
  return {
    id: user.id,
    email: user.email,
    fullName: user.fullName,
    status: user.status,
    mustChangePassword: user.mustChangePassword,
    roles,
    permissions,
  };
}

async function issueSession(user, req) {
  const refreshToken = randomToken(32);
  const refreshHash = sha256(refreshToken);
  const expiresAt = addMs(env.refreshTokenTtlMs);
  await adminSessionRepository.create({
    userId: user.id,
    refreshTokenHash: refreshHash,
    expiresAt,
    ipHash: hashIp(req.ip),
    userAgent: req.get('user-agent'),
  });
  await adminUserRepository.markLogin(user.id);
  return {
    accessToken: signAccessToken(user.id),
    refreshToken,
    accessMaxAgeMs: env.accessTokenTtlMs,
    refreshMaxAgeMs: env.refreshTokenTtlMs,
  };
}

async function login({ email, password }, req) {
  const user = await adminUserRepository.findByEmail(email);
  const valid = user && user.status === 'active' && (await verifyPassword(user.passwordHash, password));
  if (!valid) {
    await adminAuditRepository.create({
      actorId: user ? user.id : null,
      action: 'auth.login',
      resourceType: 'admin_user',
      resourceId: user ? user.id : null,
      requestId: req.requestId,
      outcome: 'failure',
      ipHash: hashIp(req.ip),
      summary: { email: String(email).trim().toLowerCase() },
    });
    const err = new Error(GENERIC_AUTH_ERROR);
    err.statusCode = 401;
    err.code = 'INVALID_CREDENTIALS';
    throw err;
  }

  const [roles, permissions] = await Promise.all([
    adminUserRepository.getRolesForUser(user.id),
    adminUserRepository.getPermissionsForUser(user.id),
  ]);
  const tokens = await issueSession(user, req);
  await adminAuditRepository.create({
    actorId: user.id,
    action: 'auth.login',
    resourceType: 'admin_user',
    resourceId: user.id,
    requestId: req.requestId,
    outcome: 'success',
    ipHash: hashIp(req.ip),
  });
  return { tokens, user: publicUser(user, roles, permissions) };
}

async function refresh(refreshToken, req) {
  if (!refreshToken) {
    const err = new Error('Session expired.');
    err.statusCode = 401;
    err.code = 'SESSION_EXPIRED';
    throw err;
  }
  const hash = sha256(refreshToken);
  const session = await adminSessionRepository.findActiveByHash(hash);
  if (!session) {
    const err = new Error('Session expired.');
    err.statusCode = 401;
    err.code = 'SESSION_EXPIRED';
    throw err;
  }
  const user = await adminUserRepository.findById(session.user_id);
  if (!user || user.status !== 'active') {
    await adminSessionRepository.revokeByHash(hash);
    const err = new Error('Session expired.');
    err.statusCode = 401;
    err.code = 'SESSION_EXPIRED';
    throw err;
  }

  const nextRefresh = randomToken(32);
  await adminSessionRepository.rotate({
    previousHash: hash,
    userId: user.id,
    refreshTokenHash: sha256(nextRefresh),
    expiresAt: addMs(env.refreshTokenTtlMs),
    ipHash: hashIp(req.ip),
    userAgent: req.get('user-agent'),
  });

  const [roles, permissions] = await Promise.all([
    adminUserRepository.getRolesForUser(user.id),
    adminUserRepository.getPermissionsForUser(user.id),
  ]);
  return {
    tokens: {
      accessToken: signAccessToken(user.id),
      refreshToken: nextRefresh,
      accessMaxAgeMs: env.accessTokenTtlMs,
      refreshMaxAgeMs: env.refreshTokenTtlMs,
    },
    user: publicUser(user, roles, permissions),
  };
}

async function logout(refreshToken) {
  if (refreshToken) {
    await adminSessionRepository.revokeByHash(sha256(refreshToken));
  }
}

async function me(userId) {
  const user = await adminUserRepository.findById(userId);
  if (!user || user.status !== 'active') {
    const err = new Error('Session expired.');
    err.statusCode = 401;
    err.code = 'SESSION_EXPIRED';
    throw err;
  }
  const [roles, permissions] = await Promise.all([
    adminUserRepository.getRolesForUser(user.id),
    adminUserRepository.getPermissionsForUser(user.id),
  ]);
  return publicUser(user, roles, permissions);
}

async function requestPasswordReset(email) {
  const user = await adminUserRepository.findByEmail(email);
  if (!user || user.status === 'disabled') {
    return { delivered: false };
  }
  await adminAuthTokenRepository.invalidateUnused(user.id, 'reset');
  const token = randomToken(32);
  await adminAuthTokenRepository.create({
    userId: user.id,
    tokenHash: sha256(token),
    purpose: 'reset',
    expiresAt: addMs(60 * 60 * 1000),
  });
  return { delivered: true, token: env.nodeEnv === 'production' ? undefined : token };
}

async function resetPassword({ token, password }) {
  assertPasswordPolicy(password);
  const record = await adminAuthTokenRepository.findValid(sha256(token), 'reset');
  if (!record) {
    const err = new Error('This reset link is invalid or has expired.');
    err.statusCode = 422;
    err.code = 'INVALID_TOKEN';
    throw err;
  }
  const passwordHash = await hashPassword(password);
  await adminUserRepository.updatePassword(record.user_id, passwordHash, 'active');
  await adminAuthTokenRepository.markUsed(record.id);
  await adminSessionRepository.revokeAllForUser(record.user_id);
}

async function activateAccount({ token, password }) {
  assertPasswordPolicy(password);
  const record = await adminAuthTokenRepository.findValid(sha256(token), 'activate');
  if (!record) {
    const err = new Error('This activation link is invalid or has expired.');
    err.statusCode = 422;
    err.code = 'INVALID_TOKEN';
    throw err;
  }
  const passwordHash = await hashPassword(password);
  await adminUserRepository.updatePassword(record.user_id, passwordHash, 'active');
  await adminAuthTokenRepository.markUsed(record.id);
}

async function inviteUser({ email, fullName, roleSlugs }, actor, requestId) {
  const existing = await adminUserRepository.findByEmail(email);
  if (existing) {
    const err = new Error('An administrator with this email already exists.');
    err.statusCode = 409;
    err.code = 'USER_EXISTS';
    throw err;
  }

  const roleIds = [];
  for (const slug of roleSlugs) {
    const roleId = await adminUserRepository.findRoleIdBySlug(slug);
    if (!roleId) {
      const err = new Error(`Unknown role: ${slug}`);
      err.statusCode = 422;
      err.code = 'VALIDATION_ERROR';
      throw err;
    }
    roleIds.push(roleId);
  }

  const userId = await withTransaction(async (connection) => {
    const id = await adminUserRepository.createUser(
      { email, fullName, passwordHash: null, status: 'invited' },
      connection
    );
    await adminUserRepository.replaceUserRoles(id, roleIds, connection);
    return id;
  });

  const token = randomToken(32);
  await adminAuthTokenRepository.create({
    userId,
    tokenHash: sha256(token),
    purpose: 'activate',
    expiresAt: addMs(7 * 24 * 60 * 60 * 1000),
  });
  await adminAuditRepository.create({
    actorId: actor.id,
    action: 'users.invite',
    resourceType: 'admin_user',
    resourceId: userId,
    requestId,
    summary: { email: email.trim().toLowerCase(), roles: roleSlugs },
  });

  return {
    userId,
    email: email.trim().toLowerCase(),
    activationToken: env.nodeEnv === 'production' ? undefined : token,
  };
}

async function deactivateUser(targetId, actor, requestId) {
  if (Number(targetId) === Number(actor.id)) {
    const err = new Error('You cannot deactivate your own account.');
    err.statusCode = 422;
    err.code = 'VALIDATION_ERROR';
    throw err;
  }
  const target = await adminUserRepository.findById(targetId);
  if (!target) {
    const err = new Error('Administrator not found.');
    err.statusCode = 404;
    err.code = 'NOT_FOUND';
    throw err;
  }
  const roles = await adminUserRepository.getRolesForUser(targetId);
  const isSuper = roles.some((role) => role.slug === 'super_admin');
  if (isSuper && (await adminUserRepository.countActiveSuperAdmins()) <= 1 && target.status === 'active') {
    const err = new Error('Cannot deactivate the last active super administrator.');
    err.statusCode = 422;
    err.code = 'LAST_SUPER_ADMIN';
    throw err;
  }
  await adminUserRepository.updateStatus(targetId, 'disabled');
  await adminSessionRepository.revokeAllForUser(targetId);
  await adminAuditRepository.create({
    actorId: actor.id,
    action: 'users.deactivate',
    resourceType: 'admin_user',
    resourceId: targetId,
    requestId,
  });
}

async function revokeSessions(targetId, actor, requestId) {
  await adminSessionRepository.revokeAllForUser(targetId);
  await adminAuditRepository.create({
    actorId: actor.id,
    action: 'users.revoke_sessions',
    resourceType: 'admin_user',
    resourceId: targetId,
    requestId,
  });
}

async function replaceRoles(targetId, roleSlugs, actor, requestId) {
  const actorPerms = await adminUserRepository.getPermissionsForUser(actor.id);
  if (!actorPerms.includes('roles.manage')) {
    const err = new Error('Insufficient permissions.');
    err.statusCode = 403;
    err.code = 'FORBIDDEN';
    throw err;
  }
  const roleIds = [];
  for (const slug of roleSlugs) {
    const roleId = await adminUserRepository.findRoleIdBySlug(slug);
    if (!roleId) {
      const err = new Error(`Unknown role: ${slug}`);
      err.statusCode = 422;
      err.code = 'VALIDATION_ERROR';
      throw err;
    }
    roleIds.push(roleId);
  }
  await adminUserRepository.replaceUserRoles(targetId, roleIds);
  await adminAuditRepository.create({
    actorId: actor.id,
    action: 'users.assign_roles',
    resourceType: 'admin_user',
    resourceId: targetId,
    requestId,
    summary: { roles: roleSlugs },
  });
}

module.exports = {
  login,
  refresh,
  logout,
  me,
  requestPasswordReset,
  resetPassword,
  activateAccount,
  inviteUser,
  deactivateUser,
  revokeSessions,
  replaceRoles,
  publicUser,
};
