import type { Metadata, Viewport } from 'next';
import './globals.css';
import { UserProvider } from '@/context/UserContext';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { CultivationModal } from '@/components/CultivationModal';
import { AvatarFrameModal } from '@/components/AvatarFrameModal';
import { SearchModal } from '@/components/SearchModal';
import { AuthModal } from '@/components/AuthModal';
import { ToastNotifier } from '@/components/ToastNotifier';
import { ResumeWatchToast } from '@/components/ResumeWatchToast';
import { NewEpisodeNotification } from '@/components/NewEpisodeNotification';
import { PreventZoom } from '@/components/PreventZoom';
import { DisableDevTools } from '@/components/DisableDevTools';
import { SourceDisclaimerBanner } from '@/components/SourceDisclaimerBanner';

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export const metadata: Metadata = {
  metadataBase: new URL('https://filmove.vercel.app'),
  title: {
    default: 'Filmove - Nền Tảng Xem Phim Anime & Hoạt Hình 3D Đỉnh Cao',
    template: '%s | Filmove',
  },
  description: 'Trải nghiệm xem phim Hoạt Hình 3D Trung Quốc (HH3D) và Anime Nhật Bản chất lượng cao Full HD, Vietsub & Thuyết Minh cực nét, bảng phong thần tu vi và lịch chiếu cập nhật liên tục.',
  keywords: [
    'anime', 
    'hoat hinh 3d', 
    'hh3d', 
    'tu tien', 
    'tien nghich', 
    'dau pha thuong khung', 
    'the gioi hoan my',
    'thon phe tinh khong',
    'solo leveling', 
    'phim anime vietsub', 
    'filmove'
  ],
  icons: {
    icon: '/logof.png',
    shortcut: '/logof.png',
    apple: '/logof.png',
  },
  openGraph: {
    title: 'Filmove - Nền Tảng Xem Phim Anime & Hoạt Hình 3D Đỉnh Cao',
    description: 'Xem phim Hoạt Hình 3D Trung Quốc (HH3D) và Anime Nhật Bản Full HD chất lượng cao, Vietsub & Thuyết Minh cực nét, bảng xếp hạng cảnh giới tu vi.',
    url: 'https://filmove.vercel.app',
    siteName: 'Filmove',
    locale: 'vi_VN',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Filmove - Nền Tảng Xem Phim Anime & Hoạt Hình 3D Đỉnh Cao',
    description: 'Xem phim Hoạt Hình 3D Trung Quốc (HH3D) và Anime Nhật Bản Full HD chất lượng cao, Vietsub & Thuyết Minh cực nét.',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="vi" suppressHydrationWarning>
      <body suppressHydrationWarning style={{ width: '100%', maxWidth: '100vw', overflowX: 'hidden' }}>
        <UserProvider>
          <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', width: '100%', maxWidth: '100vw', overflowX: 'hidden' }}>
            <Header />
            <main style={{ flex: 1, width: '100%', maxWidth: '100vw', overflowX: 'hidden' }}>{children}</main>
            <Footer />
          </div>

          {/* Global Interactive Modals & Toasts */}
          <CultivationModal />
          <AvatarFrameModal />
          <SearchModal />
          <AuthModal />
          <ToastNotifier />
          <ResumeWatchToast />
          <NewEpisodeNotification />
          <PreventZoom />
          <DisableDevTools />
          <SourceDisclaimerBanner />
        </UserProvider>
      </body>
    </html>
  );
}
