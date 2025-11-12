import User from '../models/User.js';

const DEFAULT_ADMIN_NAME = 'Blogspeed Admin';

export const ensureAdminUser = async () => {
  const adminEmail = process.env.ADMIN_EMAIL;
  const adminPassword = process.env.ADMIN_PASSWORD;
  const adminName = process.env.ADMIN_NAME || DEFAULT_ADMIN_NAME;

  if (!adminEmail || !adminPassword) {
    console.warn(
      '⚠️  ADMIN_EMAIL or ADMIN_PASSWORD not set. Skipping default admin bootstrap.'
    );
    return;
  }

  const normalizedEmail = adminEmail.toLowerCase();

  let adminUser = await User.findOne({ email: normalizedEmail }).select('+password');

  if (!adminUser) {
    adminUser = await User.create({
      name: adminName,
      email: normalizedEmail,
      password: adminPassword,
      role: 'admin',
    });

    console.log(`✅ Created default admin user: ${normalizedEmail}`);
    return;
  }

  let shouldSave = false;

  if (adminUser.role !== 'admin') {
    adminUser.role = 'admin';
    shouldSave = true;
  }

  // Only update password if explicitly requested
  if (process.env.ADMIN_RESET_PASSWORD_ON_STARTUP === 'true') {
    adminUser.password = adminPassword;
    shouldSave = true;
  }

  if (shouldSave) {
    await adminUser.save();
    console.log(`✅ Ensured admin privileges for: ${normalizedEmail}`);
  } else {
    console.log(`ℹ️  Admin user already configured: ${normalizedEmail}`);
  }
};

