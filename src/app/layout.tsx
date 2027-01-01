import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'RecoverAI — Payment recovery simulator',
  description: 'Built for Razorpay AI Buildathon (Track 03: AI Revenue Recovery). Explore retries, policy checks and human review with synthetic transactions.',
  keywords: ['Razorpay', 'Buildathon', 'AI Revenue Recovery', 'Dunning Engine', 'Fintech AI', 'UPI Autopay'],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className="bg-[#09090b] text-zinc-100 min-h-screen antialiased selection:bg-amber-500/30 selection:text-amber-200">
        {children}
      </body>
    </html>
  );
}
