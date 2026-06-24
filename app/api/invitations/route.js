import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { generateUniqueCode } from '@/lib/utils';
import { sendInvitationEmail } from '@/lib/email';

export async function GET() {
  try {
    const sql = getDb();
    const rows = await sql`SELECT * FROM invitations ORDER BY invited_at DESC`;
    return NextResponse.json(rows);
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const { invitations } = await request.json();
    const sql = getDb();
    const appUrl =
      process.env.APP_URL ||
      (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : 'http://localhost:3000');

    const existingRows = await sql`SELECT code FROM invitations`;
    const existingCodes = new Set(existingRows.map((r) => r.code));

    const results = [];

    for (const { email, customMessage } of invitations) {
      const trimmedEmail = email.trim().toLowerCase();

      const existing = await sql`
        SELECT id FROM invitations
        WHERE email = ${trimmedEmail} AND status != 'accepted'
      `;

      if (existing.length > 0) {
        results.push({ email: trimmedEmail, status: 'skipped', reason: 'Already has an open invitation' });
        continue;
      }

      const code = generateUniqueCode(existingCodes);
      existingCodes.add(code);
      const now = new Date().toISOString();

      await sql`
        INSERT INTO invitations (email, code, custom_message, invited_at, status)
        VALUES (${trimmedEmail}, ${code}, ${customMessage?.trim() || ''}, ${now}, 'pending')
      `;

      try {
        await sendInvitationEmail({ email: trimmedEmail, code, customMessage, appUrl });
        results.push({ email: trimmedEmail, status: 'sent', code });
      } catch (emailErr) {
        await sql`UPDATE invitations SET status = 'email_failed' WHERE code = ${code}`;
        results.push({ email: trimmedEmail, status: 'email_failed', error: emailErr.message });
      }
    }

    return NextResponse.json({ results });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
