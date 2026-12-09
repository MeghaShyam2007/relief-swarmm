import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = { title: 'ReliefSwarm | Mission Control', description: 'AI-assisted emergency response coordination for Telangana.' };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
