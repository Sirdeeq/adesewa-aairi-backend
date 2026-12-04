const env = require('../setup/env');

const ACCESS_COOKIE = 'aairi_admin_access';
const REFRESH_COOKIE = 'aairi_admin_refresh';

function baseCookieOptions() {
  const isProd = env.nodeEnv === 'production';
  return {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? 'none' : 'lax',
    path: '/',
    ...(env.cookieDomain ? { domain: env.cookieDomain } : {}),
  };
}

function setAuthCookies(res, { accessToken, refreshToken, accessMaxAgeMs, refreshMaxAgeMs }) {
  const base = baseCookieOptions();
  res.cookie(ACCESS_COOKIE, accessToken, { ...base, maxAge: accessMaxAgeMs });
  res.cookie(REFRESH_COOKIE, refreshToken, { ...base, maxAge: refreshMaxAgeMs });
}

function clearAuthCookies(res) {
  const base = baseCookieOptions();
  res.clearCookie(ACCESS_COOKIE, base);
  res.clearCookie(REFRESH_COOKIE, base);
}

module.exports = {
  ACCESS_COOKIE,
  REFRESH_COOKIE,
  setAuthCookies,
  clearAuthCookies,
};
