import type { Metadata } from 'next';
import './globals.css';
import { UserProvider } from '@/context/UserContext';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { CultivationModal } from '@/components/CultivationModal';
import { AvatarFrameModal } from '@/components/AvatarFrameModal';
import { SearchModal } from '@/components/SearchModal';
import { AuthModal } from '@/components/AuthModal';
import { ToastNotifier } from '@/components/ToastNotifier';

export const metadata: Metadata = {
  title: 'Filmove - Nền Tảng Xem Phim Anime & Hoạt Hình 3D Đỉnh Cao',
  description: 'Trải nghiệm xem phim hoạt hình 3D Trung Quốc (HH3D) và Anime Nhật Bản chất lượng cao 4K với hệ thống thăng cấp tu vi, bảng phong thần và lịch chiếu chuẩn xác.',
  keywords: ['anime', 'hoat hinh 3d', 'hh3d', 'tu tien', 'tien nghich', 'dau pha thuong khung', 'solo leveling', 'phim anime vietsub'],
  icons: {
    icon: '/logof.png',
    shortcut: '/logof.png',
    apple: '/logof.png',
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
        </UserProvider>
      </body>
    </html>
  );
}
