import './globals.css';
import type { Metadata } from 'next';
import { Shell } from '@/components/Shell';
export const metadata: Metadata = { title: 'Smart Grocery Manager', description: 'Shared grocery lists and pantry inventory', manifest: '/manifest.webmanifest' };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body><Shell>{children}</Shell><script dangerouslySetInnerHTML={{__html:"if ('serviceWorker' in navigator) window.addEventListener('load',()=>navigator.serviceWorker.register('/sw.js').catch(()=>{}));"}} /></body></html>;
}
