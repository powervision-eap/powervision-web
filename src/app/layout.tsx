import type { Metadata } from 'next';
import { Philosopher, Roboto, Roboto_Mono } from 'next/font/google';
import './globals.css';
import { ToastContainer } from '@/components/ui/toast';
import { QueryProvider } from '@/components/providers';
import { APP_NAME, APP_DESCRIPTION } from '@/lib/constants';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { AppInsightsInitializer } from '@/components/AppInsightsInitializer';

// Brand Kit page 9: "Use Philosopher family for headlines"
const philosopher = Philosopher({
  subsets: ['latin'],
  weight: ['400', '700'],
  variable: '--font-philosopher',
  display: 'swap',
});

// Brand Guidelines: "For all formal documents, Roboto is the only approved typeface"
// Brand Kit page 9: "Use Roboto family for subheads, body copies, and footnotes"
const roboto = Roboto({
  subsets: ['latin'],
  weight: ['300', '400', '500', '700'],
  variable: '--font-roboto',
  display: 'swap',
});

const robotoMono = Roboto_Mono({
  subsets: ['latin'],
  variable: '--font-roboto-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: APP_NAME,
  description: APP_DESCRIPTION,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${philosopher.variable} ${roboto.variable} ${robotoMono.variable}`}>
      <body className="font-sans bg-ivory text-ranger antialiased">
        <ErrorBoundary>
          <QueryProvider>
            <AppInsightsInitializer />
            {children}
            <ToastContainer />
          </QueryProvider>
        </ErrorBoundary>
      </body>
    </html>
  );
}
