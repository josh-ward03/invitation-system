'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function AcceptForm({ code, customMessage, alreadyAccepted }) {
  const router = useRouter();
  const [entered, setEntered] = useState('');
  const [accepting, setAccepting] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setEntered(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6));
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (entered !== code) {
      setError("That code doesn't match. Double-check the code in your email and try again.");
      return;
    }

    setAccepting(true);
    try {
      const res = await fetch(`/api/invitations/${code}/accept`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ enteredCode: entered }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      router.push('/thank-you');
    } catch (err) {
      setError(err.message);
      setAccepting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-white flex items-center justify-center px-4 py-12">
      <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-8 max-w-md w-full">
        <div className="text-center mb-7">
          <div className="w-16 h-16 bg-indigo-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
          </div>
          <h1 className="text-2xl font-bold text-gray-800">You've Been Invited!</h1>
        </div>

        {customMessage && (
          <div className="mb-6 bg-indigo-50 border border-indigo-100 rounded-xl px-4 py-3 text-gray-700 text-sm italic">
            "{customMessage}"
          </div>
        )}

        {alreadyAccepted ? (
          <div className="bg-green-50 border border-green-200 rounded-xl p-5 text-center">
            <p className="font-semibold text-green-800">Already Accepted</p>
            <p className="text-green-700 text-sm mt-1">This invitation has already been used.</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <p className="text-gray-500 text-sm text-center mb-5">
              Enter the 6-character code from your email to confirm your identity and accept the invitation.
            </p>

            <div className="mb-5">
              <input
                type="text"
                value={entered}
                onChange={handleChange}
                placeholder="_ _ _ _ _ _"
                maxLength={6}
                autoFocus
                className="w-full text-center text-3xl font-mono font-bold tracking-[0.5em] border-2 border-gray-300 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 rounded-xl px-4 py-4 outline-none uppercase transition-colors"
              />
            </div>

            {error && (
              <div className="mb-4 px-4 py-3 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={entered.length !== 6 || accepting}
              className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed text-white py-3.5 px-6 rounded-xl font-semibold text-base transition-colors flex items-center justify-center gap-2"
            >
              {accepting ? (
                <>
                  <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Accepting…
                </>
              ) : (
                'Accept Invitation'
              )}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
