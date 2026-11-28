import type { Metadata, Viewport } from 'next';
import CinematicExperience, { type Chapter } from '@/components/experience/CinematicExperience';
import { fromPrice, formatPrice, getCollection, getImage, getWork } from '@/content/catalog';
import { JsonLd, personOrganizationGraph } from '@/lib/schema';
import { focalPoints } from '@/content/focal-points';

// "/" is served this page for first-time visitors (see the rewrite in next.config.ts), so its metadata is the
// home page's: no page title of its own, and the canonical is "/". Only non-production builds are kept out of search.
const noindex = process.env.VERCEL_ENV !== 'production';

export const metadata: Metadata = {
  alternates: { canonical: '/' },
  ...(noindex ? { robots: { index: false, follow: false, googleBot: { index: false, follow: false } } } : {}),
};

export const viewport: Viewport = { themeColor: '#050505', colorScheme: 'dark' };

/** The chapters, in viewing order: landscapes only, strongest first, alternating mood and colour. */
const SLUGS = [
  'cloud-lake',
  'sandstone-wave',
  'heart-of-the-mountains',
  'secret-grotto',
  'sea-monolith',
  'living-sculpture',
  'the-great-bend',
  'ice-spires',
  'canyon-song',
];

export default function ExperiencePage() {
  const chapters: Chapter[] = SLUGS.map((slug) => {
    const work = getWork(slug)!;
    const img = getImage(slug);
    const gallery = getCollection(work.collection);
    const price = fromPrice(slug);
    const f = focalPoints[slug];
    return {
      slug,
      title: work.title,
      gallery: gallery?.title ?? '',
      tagline: gallery?.tagline ?? '',
      description: work.description,
      edition: work.editionSize,
      tier: work.tier === 'premier' ? 'Premier' : work.tier === 'signature' ? 'Signature' : 'Collection',
      from: price ? formatPrice(price) : undefined,
      width: img.width,
      height: img.height,
      focal: { x: (f?.x ?? 50) / 100, y: (f?.y ?? 50) / 100 },
    };
  });
  return (
    <>
      <JsonLd data={personOrganizationGraph()} />
      <CinematicExperience chapters={chapters} />
    </>
  );
}
