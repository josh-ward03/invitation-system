import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { sendInvitationEmail } from '@/lib/email';

export async function POST(request, { params }) {
  try {
    const { code } = await params;
    const sql = getDb();
    const rows = await sql`SELECT * FROM invitations WHERE code = ${code}`;
    const inv = rows[0];

    if (!inv) {
      return NextResponse.json({ error: 'Invitation not found' }, { status: 404 });
    }
    if (inv.status === 'accepted') {
      return NextResponse.json({ error: 'This invitation has already been accepted' }, { status: 400 });
    }

    const appUrl =
      process.env.APP_URL ||
      (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : 'http://localhost:3000');

    await sendInvitationEmail({
      email: inv.email,
      code: inv.code,
      customMessage: inv.custom_message,
      appUrl,
    });

    const now = new Date().toISOString();
    await sql`
      UPDATE invitations
      SET invited_at = ${now}, status = 'pending', reinvite_count = reinvite_count + 1
      WHERE code = ${code}
    `;

    return NextResponse.json({ success: true });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
