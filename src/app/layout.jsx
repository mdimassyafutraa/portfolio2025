import 'lenis/dist/lenis.css';
import './globals.css';

const title = 'M. Dimas Syafutra | Web Developer';

export const metadata = {
  metadataBase: new URL('https://mdimas.vercel.app'),
  title,
  description:
    'Portfolio M. Dimas Syafutra, Web Developer dengan pengalaman di bidang teknologi informasi, administrasi perbankan, pengelolaan data, dan operasional.',
  authors: [{ name: 'M. Dimas Syafutra' }],
  alternates: { canonical: '/' },
  icons: {
    icon: [
      { url: '/icons/favicon-32.png', sizes: '32x32', type: 'image/png' },
      { url: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
    ],
    apple: '/icons/apple-touch-icon.png',
  },
  openGraph: {
    type: 'website',
    locale: 'id_ID',
    siteName: 'M. Dimas Syafutra Portfolio',
    title,
    description: 'Portfolio profesional M. Dimas Syafutra, mencakup pengembangan web, administrasi, pengelolaan data, dan operasional.',
    url: '/',
    images: [{ url: '/icons/icon-512.png', alt: 'M. Dimas Syafutra Portfolio' }],
  },
  twitter: { card: 'summary', title, description: 'Portfolio profesional M. Dimas Syafutra.', images: ['/icons/icon-512.png'] },
};

export const viewport = { themeColor: '#fafaf9', colorScheme: 'light dark' };

// Applies the saved theme before first paint so there is no light flash.
const themeScript = "try{if(localStorage.getItem('theme')==='dark')document.documentElement.classList.add('dark')}catch(e){}";

export default function RootLayout({ children }) {
  return (
    <html lang="id" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
      </head>
      <body>{children}</body>
    </html>
  );
}
