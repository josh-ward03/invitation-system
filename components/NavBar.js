'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function NavBar() {
  const pathname = usePathname();

  if (pathname.startsWith('/accept') || pathname.startsWith('/thank-you')) {
    return null;
  }

  return (
    <nav className="bg-indigo-700 text-white shadow-md">
      <div className="max-w-7xl mx-auto px-6 py-3 flex items-center justify-between">
        <span className="font-bold text-lg tracking-tight">Invitation Manager</span>
        <div className="flex gap-2">
          {[
            { href: '/invite', label: 'Send Invites' },
            { href: '/status', label: 'Status Dashboard' },
          ].map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                pathname === href
                  ? 'bg-white text-indigo-700'
                  : 'hover:bg-indigo-600'
              }`}
            >
              {label}
            </Link>
          ))}
        </div>
      </div>
    </nav>
  );
}
