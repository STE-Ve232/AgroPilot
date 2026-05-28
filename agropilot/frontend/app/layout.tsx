import './globals.css';

export const metadata = {
  title: 'AgroPilot — Farm Management Dashboard',
  description: 'AI-driven farm management for African agriculture and global scalability.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
