import type { Metadata } from 'next';
import './style.css';
export const metadata: Metadata = { title: '나의 미디어 아카이브', description: '날짜별 사진과 동영상 아카이브' };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="ko"><body>{children}</body></html>;
}
