import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Zens Aksesuar',
  description: 'Premium jewelry parts and accessories',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
