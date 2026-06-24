'use client';
import { useState } from 'react';

const emptyRow = () => ({ email: '', customMessage: '' });

export default function InvitePage() {
  const [rows, setRows] = useState([emptyRow()]);
  const [sending, setSending] = useState(false);
  const [results, setResults] = useState(null);
  const [error, setError] = useState('');

  const addRow = () => setRows((r) => [...r, emptyRow()]);

  const removeRow = (i) =>
    setRows((r) => (r.length === 1 ? r : r.filter((_, idx) => idx !== i)));

  const update = (i, field, value) =>
    setRows((r) => r.map((row, idx) => (idx === i ? { ...row, [field]: value } : row)));

  const handleFirstEmailPaste = (e) => {
    const text = e.clipboardData.getData('text');
    const emails = text
      .split(/[\n,;\s]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    if (emails.length > 1) {
      e.preventDefault();
      setRows(emails.map((email) => ({ email, customMessage: '' })));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setResults(null);

    const valid = rows.filter((r) => r.email.trim());
    if (!valid.length) {
      setError('Enter at least one email address.');
      return;
    }

    const emailRx = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const bad = valid.filter((r) => !emailRx.test(r.email.trim()));
    if (bad.length) {
      setError(`Invalid email(s): ${bad.map((r) => r.email).join(', ')}`);
      return;
    }

    setSending(true);
    try {
      const res = await fetch('/api/invitations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          invitations: valid.map((r) => ({
            email: r.email.trim(),
            customMessage: r.customMessage.trim(),
          })),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setResults(data.results);
      if (data.results.every((r) => r.status === 'sent')) {
        setRows([emptyRow()]);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setSending(false);
    }
  };

  const validCount = rows.filter((r) => r.email.trim()).length;

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <h1 className="text-2xl font-bold text-gray-800 mb-1">Send Invitations</h1>
      <p className="text-gray-500 text-sm mb-7">
        Each person gets a unique 6-digit code emailed to them. Paste multiple emails in the
        first field to add them all at once.
      </p>

      <form onSubmit={handleSubmit}>
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="grid grid-cols-[1fr_1fr_2.5rem] gap-x-3 bg-gray-50 px-5 py-3 border-b border-gray-200">
            <span className="text-xs font-semibold uppercase tracking-wide text-gray-500">Email</span>
            <span className="text-xs font-semibold uppercase tracking-wide text-gray-500">
              Custom message <span className="font-normal normal-case">(optional)</span>
            </span>
            <span />
          </div>

          <div className="divide-y divide-gray-100">
            {rows.map((row, i) => (
              <div key={i} className="grid grid-cols-[1fr_1fr_2.5rem] gap-x-3 px-5 py-3 items-center">
                <input
                  type="text"
                  placeholder="colleague@company.com"
                  value={row.email}
                  onChange={(e) => update(i, 'email', e.target.value)}
                  onPaste={i === 0 ? handleFirstEmailPaste : undefined}
                  className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300 focus:border-indigo-400 w-full"
                />
                <input
                  type="text"
                  placeholder="A personal note for this person…"
                  value={row.customMessage}
                  onChange={(e) => update(i, 'customMessage', e.target.value)}
                  className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300 focus:border-indigo-400 w-full"
                />
                <button
                  type="button"
                  onClick={() => removeRow(i)}
                  disabled={rows.length === 1}
                  className="w-9 h-9 flex items-center justify-center rounded-full text-gray-400 hover:text-red-500 hover:bg-red-50 disabled:opacity-25 disabled:cursor-not-allowed transition-colors text-xl leading-none"
                  title="Remove row"
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={addRow}
          className="mt-3 text-sm text-indigo-600 hover:text-indigo-800 font-medium flex items-center gap-1.5"
        >
          <span className="text-base leading-none font-bold">+</span>
          Add another person
        </button>

        {error && (
          <div className="mt-5 px-4 py-3 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm">
            {error}
          </div>
        )}

        {results && (
          <div className="mt-5 bg-white border border-gray-200 rounded-xl p-5">
            <h3 className="font-semibold text-gray-700 mb-3 text-sm uppercase tracking-wide">
              Send results
            </h3>
            <div className="space-y-2">
              {results.map((r, i) => (
                <div key={i} className="flex items-start gap-2.5 text-sm">
                  <span
                    className={`mt-1 w-2.5 h-2.5 rounded-full flex-shrink-0 ${
                      r.status === 'sent'
                        ? 'bg-green-500'
                        : r.status === 'skipped'
                        ? 'bg-yellow-400'
                        : 'bg-red-400'
                    }`}
                  />
                  <div>
                    <span className="font-medium text-gray-800">{r.email}</span>
                    <span className="text-gray-500 ml-2">
                      {r.status === 'sent'
                        ? `Sent — code: `
                        : r.status === 'skipped'
                        ? `Skipped: ${r.reason}`
                        : `Failed: ${r.error}`}
                      {r.status === 'sent' && (
                        <code className="bg-gray-100 text-indigo-700 font-mono font-bold px-1.5 py-0.5 rounded tracking-wider">
                          {r.code}
                        </code>
                      )}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="mt-6">
          <button
            type="submit"
            disabled={sending || validCount === 0}
            className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed text-white px-7 py-3 rounded-xl font-semibold transition-colors flex items-center gap-2"
          >
            {sending ? (
              <>
                <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                Sending…
              </>
            ) : (
              `Send ${validCount || ''} Invitation${validCount !== 1 ? 's' : ''}`
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
