import nodemailer from 'nodemailer';

function createTransporter() {
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: parseInt(process.env.SMTP_PORT || '587'),
    secure: process.env.SMTP_SECURE === 'true',
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
}

export async function sendInvitationEmail({ email, code, customMessage, appUrl }) {
  const acceptUrl = `${appUrl}/accept/${code}`;

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8" />
      <style>
        body { font-family: -apple-system, Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 32px 20px; color: #1f2937; }
        h2  { font-size: 24px; margin-bottom: 8px; }
        p   { line-height: 1.6; color: #4b5563; }
        .msg-box { background: #f9fafb; border-left: 4px solid #6366f1; padding: 12px 16px; border-radius: 4px; margin: 20px 0; font-style: italic; }
        .code-box { background: #eef2ff; border: 2px solid #6366f1; border-radius: 12px; padding: 24px; text-align: center; margin: 28px 0; }
        .code-label { font-size: 13px; color: #6b7280; margin: 0 0 8px; }
        .code { font-size: 40px; font-weight: 700; letter-spacing: 10px; color: #4f46e5; font-family: monospace; }
        .btn { display: inline-block; background: #4f46e5; color: #ffffff !important; padding: 14px 36px; border-radius: 10px; text-decoration: none; font-size: 16px; font-weight: 600; margin: 8px 0; }
        .footer { margin-top: 40px; padding-top: 20px; border-top: 1px solid #e5e7eb; font-size: 13px; color: #9ca3af; }
      </style>
    </head>
    <body>
      <h2>You've been invited!</h2>
      ${customMessage
        ? `<div class="msg-box">${customMessage}</div>`
        : '<p>You have been invited to join our platform. Accept your invitation using the code and link below.</p>'}

      <div class="code-box">
        <p class="code-label">Your unique invitation code</p>
        <div class="code">${code}</div>
      </div>

      <p>Click the button below to accept your invitation — you'll need to enter the code above to confirm:</p>
      <a href="${acceptUrl}" class="btn">Accept Invitation →</a>

      <p style="font-size:13px;color:#9ca3af;">Can't click the button? Copy this link:<br>${acceptUrl}</p>

      <div class="footer">
        <p>If you weren't expecting this invitation, you can safely ignore this email.</p>
      </div>
    </body>
    </html>
  `;

  if (!process.env.SMTP_HOST) {
    console.log('\n─── [EMAIL PREVIEW — no SMTP configured] ─────────────────');
    console.log(`To:      ${email}`);
    console.log(`Code:    ${code}`);
    console.log(`Link:    ${acceptUrl}`);
    if (customMessage) console.log(`Message: ${customMessage}`);
    console.log('──────────────────────────────────────────────────────────\n');
    return;
  }

  const transporter = createTransporter();
  await transporter.sendMail({
    from: process.env.SMTP_FROM || process.env.SMTP_USER,
    to: email,
    subject: "You've been invited!",
    html,
  });
}
