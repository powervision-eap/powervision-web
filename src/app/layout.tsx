import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { ToastContainer } from '@/components/ui/toast';
import { QueryProvider } from '@/components/providers';
import { APP_NAME, APP_DESCRIPTION } from '@/lib/constants';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { AppInsightsInitializer } from '@/components/AppInsightsInitializer';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: APP_NAME,
  description: APP_DESCRIPTION,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={inter.className}>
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
