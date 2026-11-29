import { Plus_Jakarta_Sans } from 'next/font/google';
import { CityProvider } from '@/context/CityContext';
import { AuthProvider } from '@/context/AuthContext';
import { FavoritesProvider } from '@/context/FavoritesContext';
import Navbar from '@/components/layout/Navbar';
import BottomNav from '@/components/layout/BottomNav';
import SwRegister from '@/components/pwa/SwRegister';
import '@/styles/variables.css';
import '@/styles/globals.css';

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-plus-jakarta',
});

export const metadata = {
  title: 'KulinerID — Direktori Kuliner Indonesia',
  description: 'Temukan tempat makan terbaik di Semarang, Bandung, dan Jakarta.',
  manifest: '/manifest.json',
  icons: {
    icon: [
      { url: '/icons/icon-192x192.png', sizes: '192x192', type: 'image/png' },
      { url: '/icons/icon-512x512.png', sizes: '512x512', type: 'image/png' },
    ],
    apple: [
      { url: '/icons/apple-touch-icon.png', sizes: '180x180', type: 'image/png' },
    ],
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: 'black-translucent',
    title: 'KulinerID',
  },
};

export const viewport = {
  themeColor: '#121212',
};

export default function RootLayout({ children }) {
  return (
    <html lang="id" className={plusJakartaSans.variable}>
      <body>
        <SwRegister />
        <CityProvider>
          <AuthProvider>
            <FavoritesProvider>
              <Navbar />
              <div className="appMain">{children}</div>
              <BottomNav />
            </FavoritesProvider>
          </AuthProvider>
        </CityProvider>
      </body>
    </html>
  );
}
