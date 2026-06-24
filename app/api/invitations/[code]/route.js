import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';

export async function GET(request, { params }) {
  try {
    const { code } = await params;
    const sql = getDb();
    const rows = await sql`
      SELECT id, email, code, custom_message, status
      FROM invitations WHERE code = ${code}
    `;

    if (!rows.length) {
      return NextResponse.json({ error: 'Invitation not found' }, { status: 404 });
    }
    return NextResponse.json(rows[0]);
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
