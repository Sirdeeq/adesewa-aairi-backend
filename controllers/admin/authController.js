const { z } = require('zod');
const authService = require('../../services/auth/authService');
const { setAuthCookies, clearAuthCookies, REFRESH_COOKIE } = require('../../utils/cookies');
const { sendSuccess } = require('../../utils/response');

const loginSchema = z.object({
  email: z.string().trim().email().max(190),
  password: z.string().min(1).max(200),
});

const emailSchema = z.object({
  email: z.string().trim().email().max(190),
});

const tokenPasswordSchema = z.object({
  token: z.string().trim().min(20).max(200),
  password: z.string().min(12).max(200),
});

function applyTokens(res, tokens) {
  setAuthCookies(res, tokens);
}

async function login(req, res, next) {
  try {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      const err = new Error('Invalid email or password.');
      err.statusCode = 401;
      err.code = 'INVALID_CREDENTIALS';
      throw err;
    }
    const { tokens, user } = await authService.login(parsed.data, req);
    applyTokens(res, tokens);
    return sendSuccess(res, 200, { user });
  } catch (err) {
    return next(err);
  }
}

async function refresh(req, res, next) {
  try {
    const result = await authService.refresh(req.cookies?.[REFRESH_COOKIE], req);
    applyTokens(res, result.tokens);
    return sendSuccess(res, 200, { user: result.user });
  } catch (err) {
    return next(err);
  }
}

async function logout(req, res, next) {
  try {
    await authService.logout(req.cookies?.[REFRESH_COOKIE]);
    clearAuthCookies(res);
    return sendSuccess(res, 200, { loggedOut: true });
  } catch (err) {
    return next(err);
  }
}

async function me(req, res, next) {
  try {
    const user = await authService.me(req.admin.id);
    return sendSuccess(res, 200, { user });
  } catch (err) {
    return next(err);
  }
}

async function forgotPassword(req, res, next) {
  try {
    const parsed = emailSchema.safeParse(req.body);
    if (parsed.success) {
      const result = await authService.requestPasswordReset(parsed.data.email);
      return sendSuccess(res, 200, {
        message: 'If an account exists for that email, a reset link has been issued.',
        resetToken: result.token,
      });
    }
    return sendSuccess(res, 200, {
      message: 'If an account exists for that email, a reset link has been issued.',
    });
  } catch (err) {
    return next(err);
  }
}

async function resetPassword(req, res, next) {
  try {
    const parsed = tokenPasswordSchema.safeParse(req.body);
    if (!parsed.success) {
      const err = new Error('Invalid reset request.');
      err.statusCode = 422;
      err.code = 'VALIDATION_ERROR';
      throw err;
    }
    await authService.resetPassword(parsed.data);
    clearAuthCookies(res);
    return sendSuccess(res, 200, { reset: true });
  } catch (err) {
    return next(err);
  }
}

async function activate(req, res, next) {
  try {
    const parsed = tokenPasswordSchema.safeParse(req.body);
    if (!parsed.success) {
      const err = new Error('Invalid activation request.');
      err.statusCode = 422;
      err.code = 'VALIDATION_ERROR';
      throw err;
    }
    await authService.activateAccount(parsed.data);
    return sendSuccess(res, 200, { activated: true });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  login,
  refresh,
  logout,
  me,
  forgotPassword,
  resetPassword,
  activate,
};
