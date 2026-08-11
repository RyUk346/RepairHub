import type { Metadata } from 'next';
import { Inter, Sora } from 'next/font/google';
import Footer from '@/components/layout/Footer';
import Navbar from '@/components/layout/Navbar';
import { AuthProvider } from '@/context/AuthContext';
import './globals.css';

const inter = Inter({ subsets: ['latin'], variable: '--font-sans', display: 'swap' });
const sora = Sora({ subsets: ['latin'], variable: '--font-display', display: 'swap' });

export const metadata: Metadata = {
  title: {
    default: 'RepairHub — Book trusted home service professionals',
    template: '%s · RepairHub',
  },
  description:
    'Find and book background-checked plumbers, electricians, cleaners and AC technicians. Transparent pricing, tracked jobs, verified reviews.',
  keywords: ['home services', 'plumber', 'electrician', 'cleaning', 'AC repair', 'Dhaka'],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${sora.variable}`}>
      <body>
        <AuthProvider>
          <Navbar />
          <main className="min-h-[60vh]">{children}</main>
          <Footer />
        </AuthProvider>
      </body>
    </html>
  );
}
