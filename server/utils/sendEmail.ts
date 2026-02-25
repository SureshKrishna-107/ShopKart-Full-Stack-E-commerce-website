interface SendResetPasswordEmailInput {
  to: string;
  resetUrl: string;
  name?: string;
}

interface SendOtpEmailInput {
  to: string;
  otp: string;
  name?: string;
}

interface SendEmailResult {
  sent: boolean;
  reason?: 'nodemailer_missing' | 'smtp_not_configured' | 'invalid_smtp_port' | 'send_failed';
}

interface MailTransport {
  sendMail: (options: {
    from: string;
    to: string;
    subject: string;
    text: string;
    html: string;
  }) => Promise<unknown>;
}

const escapeHtml = (value: string): string =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const resolveTransport = (): {
  transport: MailTransport | null;
  reason?: SendEmailResult['reason'];
} => {
  let nodemailerModule: { createTransport: (config: unknown) => MailTransport } | null = null;

  try {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    nodemailerModule = require('nodemailer') as {
      createTransport: (config: unknown) => MailTransport;
    };
  } catch (_error) {
    return { transport: null, reason: 'nodemailer_missing' };
  }

  const host = String(process.env.SMTP_HOST || '').trim();
  const user = String(process.env.SMTP_USER || '').trim();
  const pass = String(process.env.SMTP_PASS || '').trim();
  const rawPort = String(process.env.SMTP_PORT || '587').trim();
  const port = Number(rawPort);

  if (!host || !user || !pass) {
    return { transport: null, reason: 'smtp_not_configured' };
  }

  if (!Number.isInteger(port) || port <= 0) {
    return { transport: null, reason: 'invalid_smtp_port' };
  }

  const secureEnv = String(process.env.SMTP_SECURE || '').trim().toLowerCase();
  const secure = secureEnv === 'true' || port === 465;

  return {
    transport: nodemailerModule.createTransport({
      host,
      port,
      secure,
      auth: {
        user,
        pass,
      },
    }),
  };
};

// ─── Send OTP Email ───
export const sendOtpEmail = async ({
  to,
  otp,
  name,
}: SendOtpEmailInput): Promise<SendEmailResult> => {
  const { transport, reason } = resolveTransport();

  if (!transport || reason) {
    return { sent: false, reason };
  }

  const appName = String(process.env.APP_NAME || 'ShopKart').trim();
  const from = String(process.env.SMTP_FROM || process.env.SMTP_USER || 'no-reply@shopkart.local').trim();
  const safeName = String(name || 'there').trim() || 'there';
  const escapedName = escapeHtml(safeName);
  const subject = `${appName} — Your Password Reset OTP`;

  const text =
    `Hello ${safeName},\n\n` +
    `Your OTP for password reset is: ${otp}\n\n` +
    `This OTP is valid for 10 minutes.\n` +
    `If you did not request this, you can safely ignore this email.`;

  const html = `
    <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 480px; margin: 0 auto; background: #ffffff; border-radius: 12px; overflow: hidden; border: 1px solid #e5e7eb;">
      <div style="background: linear-gradient(135deg, #131921 0%, #232f3e 100%); padding: 28px 24px; text-align: center;">
        <h1 style="margin: 0; color: #ff9900; font-size: 22px; letter-spacing: 1px;">${appName}</h1>
        <p style="margin: 6px 0 0; color: #8b949e; font-size: 13px;">Password Reset Request</p>
      </div>
      <div style="padding: 32px 24px;">
        <p style="margin: 0 0 16px; color: #1f2937; font-size: 15px;">Hello <strong>${escapedName}</strong>,</p>
        <p style="margin: 0 0 24px; color: #4b5563; font-size: 14px; line-height: 1.6;">
          We received a request to reset your password. Use the OTP below to proceed:
        </p>
        <div style="background: #f9fafb; border: 2px dashed #ff9900; border-radius: 10px; padding: 20px; text-align: center; margin: 0 0 24px;">
          <span style="font-size: 36px; font-weight: 700; letter-spacing: 10px; color: #131921; font-family: 'Courier New', monospace;">${otp}</span>
        </div>
        <p style="margin: 0 0 8px; color: #6b7280; font-size: 13px; text-align: center;">
          ⏱️ This OTP expires in <strong>10 minutes</strong>
        </p>
        <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 24px 0;" />
        <p style="margin: 0; color: #9ca3af; font-size: 12px; line-height: 1.5;">
          If you did not request a password reset, please ignore this email. Your account remains secure.
        </p>
      </div>
      <div style="background: #f9fafb; padding: 16px 24px; text-align: center; border-top: 1px solid #e5e7eb;">
        <p style="margin: 0; color: #9ca3af; font-size: 11px;">&copy; ${new Date().getFullYear()} ${appName}. All rights reserved.</p>
      </div>
    </div>
  `;

  try {
    await transport.sendMail({
      from,
      to,
      subject,
      text,
      html,
    });
    return { sent: true };
  } catch (_error) {
    return { sent: false, reason: 'send_failed' };
  }
};

// ─── Send Reset Password Link Email (legacy — kept for backward compat) ───
export const sendResetPasswordEmail = async ({
  to,
  resetUrl,
  name,
}: SendResetPasswordEmailInput): Promise<SendEmailResult> => {
  const { transport, reason } = resolveTransport();

  if (!transport || reason) {
    return { sent: false, reason };
  }

  const appName = String(process.env.APP_NAME || 'ShopKart').trim();
  const from = String(process.env.SMTP_FROM || process.env.SMTP_USER || 'no-reply@shopkart.local').trim();
  const safeName = String(name || 'there').trim() || 'there';
  const escapedName = escapeHtml(safeName);
  const escapedResetUrl = escapeHtml(resetUrl);
  const subject = `${appName} password reset request`;

  const text =
    `Hello ${safeName},\n\n` +
    `We received a request to reset your ${appName} password.\n` +
    `Use the link below to set a new password:\n${resetUrl}\n\n` +
    `This link expires in 15 minutes.\n` +
    `If you did not request this, you can safely ignore this email.`;

  const html = `
    <div style="font-family: Arial, sans-serif; color: #1f2937; line-height: 1.5;">
      <h2 style="margin: 0 0 12px;">${appName} Password Reset</h2>
      <p>Hello ${escapedName},</p>
      <p>We received a request to reset your password.</p>
      <p>
        <a href="${escapedResetUrl}" style="display:inline-block;background:#f59e0b;color:#111827;padding:10px 16px;text-decoration:none;border-radius:6px;font-weight:600;">
          Reset Password
        </a>
      </p>
      <p style="word-break: break-all;">If the button does not work, copy and paste this link:<br/>${escapedResetUrl}</p>
      <p>This link expires in <strong>15 minutes</strong>.</p>
      <p>If you did not request this, you can ignore this email.</p>
    </div>
  `;

  try {
    await transport.sendMail({
      from,
      to,
      subject,
      text,
      html,
    });
    return { sent: true };
  } catch (_error) {
    return { sent: false, reason: 'send_failed' };
  }
};
