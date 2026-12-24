import { Suspense } from 'react';
import Providers from './components/Providers';
import WalletWidget from './components/WalletWidget';
import Link from 'next/link';
import './styles/globals.css';

function Navbar({
  isDynamicConfigured,
  showWalletWidget = true,
}: {
  isDynamicConfigured: boolean;
  showWalletWidget?: boolean;
}) {
  return (
    <nav className="flex justify-between items-center p-4 border-b bg-white">
      <Link href="/" className="font-bold text-lg text-green-600">Sirkular AI</Link>
      <div className="flex items-center gap-4">
        {!isDynamicConfigured ? (
          <span>Wallet belum dikonfigurasi</span>
        ) : showWalletWidget ? (
          <WalletWidget />
        ) : (
          <span>Memuat wallet…</span>
        )}
      </div>
    </nav>
  );
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const configuredEnvironmentId = process.env.NEXT_PUBLIC_DYNAMIC_ENVIRONMENT_ID;
  const environmentId =
    configuredEnvironmentId &&
    configuredEnvironmentId !== 'your-dynamic-environment-id-here' &&
    configuredEnvironmentId !== 'dummy-environment-id'
      ? configuredEnvironmentId
      : undefined;

  return (
    <html lang="en">
      <body className="min-h-screen flex flex-col bg-gray-50">
        <Suspense
          fallback={
            <>
              <Navbar
                isDynamicConfigured={Boolean(environmentId)}
                showWalletWidget={false}
              />
              <main className="flex-grow">{children}</main>
            </>
          }
        >
          <Providers environmentId={environmentId}>
            <Navbar isDynamicConfigured={Boolean(environmentId)} />
            <main className="flex-grow">
              {children}
            </main>
          </Providers>
        </Suspense>
      </body>
    </html>
  );
}
