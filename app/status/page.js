'use client';
import { useState, useEffect, useCallback } from 'react';
import { fmtDate } from '@/lib/utils';

const STATUS_STYLES = {
  pending:      { bg: 'bg-yellow-100', text: 'text-yellow-800', label: 'Pending' },
  clicked:      { bg: 'bg-blue-100',   text: 'text-blue-800',   label: 'Link Clicked' },
  accepted:     { bg: 'bg-green-100',  text: 'text-green-800',  label: 'Accepted' },
  email_failed: { bg: 'bg-red-100',    text: 'text-red-800',    label: 'Send Failed' },
};

function Badge({ status }) {
  const s = STATUS_STYLES[status] || STATUS_STYLES.pending;
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${s.bg} ${s.text}`}>
      {s.label}
    </span>
  );
}

function StatCard({ label, value, color }) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-5">
      <div className={`text-3xl font-bold ${color}`}>{value}</div>
      <div className="text-sm text-gray-500 mt-1">{label}</div>
    </div>
  );
}

export default function StatusPage() {
  const [invitations, setInvitations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [reinviting, setReinviting] = useState(null);
  const [toast, setToast] = useState('');

  const fetchAll = useCallback(async () => {
    try {
      const res = await fetch('/api/invitations');
      setInvitations(await res.json());
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3000);
  };

  const handleReinvite = async (code, email) => {
    setReinviting(code);
    try {
      const res = await fetch(`/api/invitations/${code}/reinvite`, { method: 'POST' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      showToast(`Reinvite sent to ${email}`);
      await fetchAll();
    } catch (err) {
      showToast(`Error: ${err.message}`);
    } finally {
      setReinviting(null);
    }
  };

  const stats = {
    total:    invitations.length,
    pending:  invitations.filter((i) => i.status === 'pending').length,
    clicked:  invitations.filter((i) => i.status === 'clicked').length,
    accepted: invitations.filter((i) => i.status === 'accepted').length,
  };

  const FILTERS = [
    { key: 'all',      label: `All (${stats.total})` },
    { key: 'pending',  label: `Pending (${stats.pending})` },
    { key: 'clicked',  label: `Clicked (${stats.clicked})` },
    { key: 'accepted', label: `Accepted (${stats.accepted})` },
  ];

  const shown =
    filter === 'all' ? invitations : invitations.filter((i) => i.status === filter);

  return (
    <div className="max-w-7xl mx-auto px-4 py-10">
      {/* Toast */}
      {toast && (
        <div className="fixed top-4 right-4 bg-gray-900 text-white px-4 py-3 rounded-xl text-sm shadow-lg z-50 transition-all">
          {toast}
        </div>
      )}

      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Status Dashboard</h1>
          <p className="text-gray-500 text-sm mt-1">Track who accepted and when</p>
        </div>
        <button
          onClick={fetchAll}
          className="text-sm text-indigo-600 hover:text-indigo-800 font-medium border border-indigo-200 hover:border-indigo-400 px-4 py-2 rounded-lg transition-colors"
        >
          ↻ Refresh
        </button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <StatCard label="Total Invited" value={stats.total}    color="text-gray-800" />
        <StatCard label="Pending"       value={stats.pending}  color="text-yellow-600" />
        <StatCard label="Link Clicked"  value={stats.clicked}  color="text-blue-600" />
        <StatCard label="Accepted"      value={stats.accepted} color="text-green-600" />
      </div>

      <div className="flex gap-2 mb-4 flex-wrap">
        {FILTERS.map(({ key, label }) => (
          <button
            key={key}
            onClick={() => setFilter(key)}
            className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${
              filter === key
                ? 'bg-indigo-600 text-white'
                : 'bg-white text-gray-600 border border-gray-200 hover:border-indigo-300'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="text-center py-16 text-gray-400">Loading…</div>
      ) : shown.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          No invitations{filter !== 'all' ? ' with this status' : ''}.
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-200 text-xs uppercase tracking-wide text-gray-500">
                <tr>
                  <th className="text-left px-4 py-3 font-semibold">Email</th>
                  <th className="text-left px-4 py-3 font-semibold">Code</th>
                  <th className="text-left px-4 py-3 font-semibold">Status</th>
                  <th className="text-left px-4 py-3 font-semibold">Sent At</th>
                  <th className="text-left px-4 py-3 font-semibold">Link Clicked</th>
                  <th className="text-left px-4 py-3 font-semibold">Code Entered</th>
                  <th className="text-left px-4 py-3 font-semibold">Accepted At</th>
                  <th className="text-center px-4 py-3 font-semibold">Reinvites</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {shown.map((inv) => (
                  <tr key={inv.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3 font-medium text-gray-800 max-w-[200px] truncate">
                      {inv.email}
                    </td>
                    <td className="px-4 py-3">
                      <code className="bg-indigo-50 text-indigo-700 font-mono font-bold px-2 py-1 rounded tracking-widest text-xs">
                        {inv.code}
                      </code>
                    </td>
                    <td className="px-4 py-3">
                      <Badge status={inv.status} />
                    </td>
                    <td className="px-4 py-3 text-gray-500 whitespace-nowrap">{fmtDate(inv.invited_at)}</td>
                    <td className="px-4 py-3 text-gray-500 whitespace-nowrap">{fmtDate(inv.link_clicked_at)}</td>
                    <td className="px-4 py-3 text-gray-500 whitespace-nowrap">{fmtDate(inv.code_entered_at)}</td>
                    <td className="px-4 py-3 text-gray-500 whitespace-nowrap">{fmtDate(inv.accepted_at)}</td>
                    <td className="px-4 py-3 text-center text-gray-500">{inv.reinvite_count}</td>
                    <td className="px-4 py-3">
                      {inv.status !== 'accepted' && (
                        <button
                          onClick={() => handleReinvite(inv.code, inv.email)}
                          disabled={reinviting === inv.code}
                          className="text-xs text-indigo-600 hover:text-indigo-800 font-medium border border-indigo-200 hover:border-indigo-400 px-3 py-1.5 rounded-lg transition-colors disabled:opacity-50 whitespace-nowrap"
                        >
                          {reinviting === inv.code ? 'Sending…' : 'Reinvite'}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
