import type { Metadata } from 'next';
import HomeContent from './HomeContent';

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_VERCEL_URL
      ? `https://${process.env.NEXT_PUBLIC_VERCEL_URL}`
      : 'https://thekccf.org',
  ),
  title:
    "Childhood Cancer Charity | Koenig Childhood Cancer Foundation",
  description:
    "Koenig Childhood Cancer Foundation is a childhood cancer charity founded by childhood cancer survivor Elana Koenig at age 11. 4,800+ families helped and 135,000+ gift bags delivered.",
  keywords: [
    'childhood cancer charity',
    'childhood cancer foundation',
    'family run charity',
    'fast growing charity',
    'non profit helping children battling cancer',
    'financial suport',
    'emotional support',
    'healing summer camp for children battling cancer and their siblings',
    'child founder',
    'survivor founder',
    'CSR',
    'corporate partnership',
  ],
  openGraph: {
    title:
      "Childhood Cancer Charity | Koenig Childhood Cancer Foundation",
    description:
      "Koenig Childhood Cancer Foundation is a childhood cancer charity founded by childhood cancer survivor Elana Koenig at age 11. 4,800+ families helped and 135,000+ gift bags delivered.",
    type: 'website',
    url: process.env.NEXT_PUBLIC_VERCEL_URL
      ? `https://${process.env.NEXT_PUBLIC_VERCEL_URL}`
      : 'https://thekccf.org',
    images: [
      {
        url: '/og-image.jpg',
        width: 1200,
        height: 630,
        alt: 'Elana Koenig with a child in the hospital, and the words Helping Children Beat Cancer',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title:
      "Childhood Cancer Charity | Koenig Childhood Cancer Foundation",
    description:
      "Koenig Childhood Cancer Foundation is a childhood cancer charity founded by childhood cancer survivor Elana Koenig at age 11. 4,800+ families helped and 135,000+ gift bags delivered.",
    images: ['/og-image.jpg'],
  },
  robots: {
    index: true,
    follow: true,
  },
  alternates: {
    canonical: 'https://thekccf.org/',
  },
};

export default function Home() {
  return <HomeContent />;
}
