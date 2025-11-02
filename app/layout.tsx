import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'e-Tix - Bus Ticketing Platform',
  description: 'Book bus tickets online with ease',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}

