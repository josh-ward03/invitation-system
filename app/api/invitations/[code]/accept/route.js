import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';

export async function POST(request, { params }) {
  try {
    const { code } = await params;
    const sql = getDb();
    const rows = await sql`SELECT * FROM invitations WHERE code = ${code}`;
    const inv = rows[0];

    if (!inv) {
      return NextResponse.json({ error: 'Invalid invitation code' }, { status: 404 });
    }
    if (inv.status === 'accepted') {
      return NextResponse.json({ error: 'This invitation has already been accepted' }, { status: 400 });
    }

    const now = new Date().toISOString();
    await sql`
      UPDATE invitations
      SET code_entered_at = ${now}, accepted_at = ${now}, status = 'accepted'
      WHERE code = ${code}
    `;

    return NextResponse.json({ success: true });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
