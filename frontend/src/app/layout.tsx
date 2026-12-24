import type { Metadata, Viewport } from 'next';
import { Geist, Geist_Mono, Gloock, Kalam } from 'next/font/google';
import { Providers } from './providers';
import './globals.css';

const geistSans = Geist({ variable: '--font-geist-sans', subsets: ['latin'] });
const geistMono = Geist_Mono({ variable: '--font-geist-mono', subsets: ['latin'] });
const gloock = Gloock({ variable: '--font-gloock', weight: '400', subsets: ['latin'] });
const kalam = Kalam({ variable: '--font-kalam', weight: ['400', '700'], subsets: ['latin'] });

export const metadata: Metadata = {
  title: { default: 'CareSlot Family Clinic', template: '%s · CareSlot' },
  description:
    'Book a visit at CareSlot Family Clinic in one message. Real free times, confirmed by you.',
};

export const viewport: Viewport = {
  themeColor: '#0f5257',
};

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${gloock.variable} ${kalam.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
