import { getDb } from '@/lib/db';
import AcceptForm from './AcceptForm';

export default async function AcceptPage({ params }) {
  const { code } = await params;
  const sql = getDb();

  const rows = await sql`SELECT * FROM invitations WHERE code = ${code}`;
  const inv = rows[0];

  if (inv && !inv.link_clicked_at) {
    await sql`
      UPDATE invitations
      SET link_clicked_at = ${new Date().toISOString()},
          status = CASE WHEN status = 'pending' THEN 'clicked' ELSE status END
      WHERE code = ${code}
    `;
  }

  if (!inv) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-50 to-white flex items-center justify-center px-4">
        <div className="bg-white rounded-2xl shadow border border-gray-100 p-10 max-w-md w-full text-center">
          <div className="text-5xl mb-4">🔍</div>
          <h1 className="text-xl font-bold text-gray-800 mb-2">Invalid Invitation</h1>
          <p className="text-gray-500 text-sm">
            This invitation link is invalid or has expired. Please check your email and try again.
          </p>
        </div>
      </div>
    );
  }

  return (
    <AcceptForm
      code={inv.code}
      customMessage={inv.custom_message}
      alreadyAccepted={inv.status === 'accepted'}
    />
  );
}
