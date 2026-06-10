import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'AI Alt Text Generator | Generate Accessible Image Alt Text',
  description: 'Generate SEO-optimized, accessible alt text for images using AI. Improve your website\'s accessibility and SEO with our free alt text generator tool.',
  keywords: ['alt text generator', 'AI alt text', 'image alt text', 'SEO alt text', 'accessibility tool'],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-background font-sans antialised">
        {children}
      </body>
    </html>
  );
}
