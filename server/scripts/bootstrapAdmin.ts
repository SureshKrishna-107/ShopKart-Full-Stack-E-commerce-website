import dotenv from 'dotenv';
dotenv.config();

import connectDB from '../config/db';
import Admin from '../models/Admin';

/**
 * Seeds the initial admin if no admin exists in the `admins` collection.
 * Reads credentials from environment variables with sensible defaults.
 * Safe to call multiple times — only creates an admin if none exists.
 */
export const seedAdmin = async (): Promise<void> => {
  const adminName = (process.env.ADMIN_NAME || 'ShopKart Admin').trim();
  const adminEmail = (process.env.ADMIN_EMAIL || 'admin@shopkart.com').trim().toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD || 'Admin@1234';

  if (!adminEmail) {
    console.warn('[Admin Seed] ADMIN_EMAIL not set, skipping admin seed.');
    return;
  }

  if (!adminPassword || adminPassword.length < 6) {
    console.warn('[Admin Seed] ADMIN_PASSWORD must be at least 6 characters, skipping.');
    return;
  }

  try {
    // Check if ANY admin exists in the admins collection
    const adminExists = await Admin.findOne({});

    if (adminExists) {
      // Admin already exists — no action needed
      return;
    }

    // Create fresh admin
    await Admin.create({
      name: adminName,
      email: adminEmail,
      password: adminPassword,
      role: 'superadmin',
    });
    console.log(`[Admin Seed] Admin created: ${adminEmail}`);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    console.error(`[Admin Seed] Failed: ${message}`);
  }
};

// ─── CLI Mode ───
// When run directly via: npm run seed:admin
const isRunDirectly = require.main === module;

if (isRunDirectly) {
  const parseArgs = () => {
    const args = process.argv.slice(2);
    return {
      resetPassword: args.includes('--reset-password'),
    };
  };

  const runCli = async () => {
    const adminEmail = (process.env.ADMIN_EMAIL || 'admin@shopkart.com').trim().toLowerCase();
    const adminPassword = process.env.ADMIN_PASSWORD || 'Admin@1234';
    const adminName = (process.env.ADMIN_NAME || 'ShopKart Admin').trim();
    const { resetPassword } = parseArgs();

    await connectDB();

    if (resetPassword) {
      const admin = await Admin.findOne({ email: adminEmail });
      if (!admin) {
        console.log(`[Admin CLI] No admin found with email: ${adminEmail}`);
        process.exit(1);
      }
      admin.password = adminPassword;
      admin.name = adminName || admin.name;
      await admin.save();
      console.log(`[Admin CLI] Password reset for: ${adminEmail}`);
      process.exit(0);
    }

    // Normal seed
    await seedAdmin();
    process.exit(0);
  };

  runCli().catch((err) => {
    console.error('[Admin CLI] Error:', err instanceof Error ? err.message : err);
    process.exit(1);
  });
}
