import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Nova - AI-Powered GitHub Pull Request Reviewer',
  description: 'Nova autonomously reviews GitHub PRs using Claude AI. Installs as a GitHub App, 20+ analyzers, animated dashboard, and intelligent code reviews.',
  keywords: 'GitHub, Pull Request, Code Review, AI, Claude, Security, DevTools',
  authors: [{ name: 'Nova' }],
  openGraph: {
    title: 'Nova - AI-Powered PR Reviewer',
    description: 'Autonomous GitHub Pull Request reviews powered by Claude AI',
    type: 'website',
    url: 'https://nova.app',
    images: ['https://nova.app/og-image.png'],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
