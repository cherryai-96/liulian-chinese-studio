import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'LIULIAN | Hoc Tieng Trung HSK 1-6 Qua Video & Cham Diem Shadowing AI',
  description:
    'Bien moi video yeu thich thanh bai hoc tieng Trung HSK 1-6: Phu de tach tu Pinyin, Cham diem phat am & duong cong thanh dieu F0 DTW, Dong vai Hoi thoai AI.'
};

export default function RootLayout({
  children
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="vi" suppressHydrationWarning>
      <body className="min-h-screen">{children}</body>
    </html>
  );
}
