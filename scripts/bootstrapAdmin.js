const env = require('../setup/env');
const { initDB, closeDB, withTransaction } = require('../setup/db');
const { hashPassword, assertPasswordPolicy } = require('../services/auth/passwordService');
const adminUserRepository = require('../repositories/admin/adminUserRepository');

async function bootstrap() {
  env.validateDbEnv();
  env.validateAuthEnv();

  const email = (process.env.ADMIN_BOOTSTRAP_EMAIL || '').trim().toLowerCase();
  const fullName = (process.env.ADMIN_BOOTSTRAP_NAME || 'AAIRI Super Administrator').trim();
  const password = process.env.ADMIN_BOOTSTRAP_PASSWORD || '';

  if (!email || !password) {
    throw new Error('Set ADMIN_BOOTSTRAP_EMAIL and ADMIN_BOOTSTRAP_PASSWORD before running bootstrap.');
  }
  assertPasswordPolicy(password);

  await initDB();
  const existingCount = await adminUserRepository.countUsers();
  if (existingCount > 0) {
    console.log('Administrators already exist. Bootstrap skipped.');
    return;
  }

  const existingEmail = await adminUserRepository.findByEmail(email);
  if (existingEmail) {
    console.log('Bootstrap email already exists. Bootstrap skipped.');
    return;
  }

  const passwordHash = await hashPassword(password);
  const roleId = await adminUserRepository.findRoleIdBySlug('super_admin');
  if (!roleId) {
    throw new Error('super_admin role is missing. Run `npm run db:migrate` first.');
  }

  await withTransaction(async (connection) => {
    const userId = await adminUserRepository.createUser(
      { email, fullName, passwordHash, status: 'active' },
      connection
    );
    await adminUserRepository.replaceUserRoles(userId, [roleId], connection);
    return userId;
  });

  console.log(`Created first super administrator: ${email}`);
}

bootstrap()
  .catch((err) => {
    console.error(err.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await closeDB();
  });
