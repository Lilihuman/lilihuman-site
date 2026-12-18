import Image from 'next/image';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import LeafDot from '@/components/LeafDot';
import { getFreebieBySlug } from '@/data/freebies';
import { getProductById } from '@/data/products';

/**
 * UNLISTED direct-download pages for Human Note readers — /gift/<slug>.
 *
 * Same idea as app/free/the-not-yet-list: newsletter readers already gave
 * their email, so these pages skip the email gate and download straight away.
 * The public /free/<slug> pages (with the email gate) stay exactly as they
 * are for Pinterest and social. Not in nav, not indexed.
 *
 * Built for the Dec 18, 2026 holiday issue ("every freebie in one place").
 */

type Gift = {
  slug: string;
  name: string;
  headline: string;
  emphasis: string;
  subhead: string;
  pdf: string;
  image: string;
  width: number;
  height: number;
};

/** Gifts that reuse a /free/<slug> landing's words and its product's file. */
const FROM_FREEBIES = [
  'full-body-burn',
  'arms-and-shoulders',
  'car-ride-mobility',
  'daily-mobility',
  'in-bed-core-workout',
  'move-play-grow',
  'memory-keeping',
  '20-minute-reset',
];

/** Gifts that only ever existed as a PDF sent in the newsletter. */
const STANDALONE: Gift[] = [
  {
    slug: 'party-plan',
    name: 'The Party Plan That Fits on One Page',
    headline: 'The Party Plan That',
    emphasis: 'Fits on One Page',
    subhead: 'Plan the party you can actually enjoy, for a little one under five.',
    pdf: '/downloads/the-party-plan-that-fits-on-one-page.pdf',
    image: '/images/freebies/the-party-plan-that-fits-on-one-page-banner.png',
    width: 1672,
    height: 941,
  },
  {
    slug: 'birthday-rescue-mission',
    name: 'The Birthday Rescue Mission',
    headline: 'The Birthday',
    emphasis: 'Rescue Mission',
    subhead: 'A playful 15-minute parent-and-toddler workout. No equipment needed.',
    pdf: '/downloads/the-birthday-rescue-mission.pdf',
    image: '/images/freebies/the-birthday-rescue-mission-banner.png',
    width: 1672,
    height: 941,
  },
  {
    slug: 'be-your-own-friend',
    name: 'Be Your Own Friend',
    headline: 'Be Your',
    emphasis: 'Own Friend',
    subhead: "A 10-minute reset for the days you're hardest on yourself.",
    pdf: '/downloads/be-your-own-friend.pdf',
    image: '/images/freebies/be-your-own-friend-cover.png',
    width: 1024,
    height: 384,
  },
];

function fromFreebie(slug: string): Gift | undefined {
  const freebie = getFreebieBySlug(slug);
  const product = freebie ? getProductById(freebie.productId) : undefined;
  if (!freebie || !product || !product.filePath || !product.image || product.hidden) return undefined;
  return {
    slug,
    name: product.name,
    headline: freebie.headline,
    emphasis: freebie.emphasis,
    subhead: freebie.subhead,
    pdf: product.filePath,
    image: product.image,
    width: freebie.image.width,
    height: freebie.image.height,
  };
}

function getGift(slug: string): Gift | undefined {
  if (FROM_FREEBIES.includes(slug)) return fromFreebie(slug);
  return STANDALONE.find((g) => g.slug === slug);
}

export function generateStaticParams() {
  return [...FROM_FREEBIES, ...STANDALONE.map((g) => g.slug)].map((slug) => ({ slug }));
}

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const gift = getGift(params.slug);
  if (!gift) return {};
  return {
    title: `${gift.name} — for Human Note readers | Lili Human`,
    description: gift.subhead,
    robots: { index: false, follow: false },
  };
}

export default function GiftPage({ params }: { params: { slug: string } }) {
  const gift = getGift(params.slug);
  if (!gift) notFound();

  return (
    <section className="max-w-6xl mx-auto px-5 md:px-8 pt-20 pb-24">
      <span className="section-eyebrow">
        <LeafDot /> A Human Note gift
      </span>

      <div className="grid md:grid-cols-2 gap-10 md:gap-14 items-center mt-4">
        <div>
          <h1 className="font-heading text-5xl md:text-6xl font-light text-brown leading-tight">
            {gift.headline} <em className="italic text-sage">{gift.emphasis}</em>
          </h1>
          <p className="font-body text-lg text-mocha/80 mt-5 leading-relaxed">{gift.subhead}</p>

          <div className="mt-8 max-w-sm">
            <a
              href={gift.pdf}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary inline-block text-sm"
            >
              Download free &rarr;
            </a>
            <p className="font-body text-xs text-mocha/50 mt-3 leading-relaxed">
              This one&rsquo;s just for Human Note readers. No sign-up, no catch.
            </p>
          </div>
        </div>

        <div className="relative">
          <div className="relative rounded-3xl overflow-hidden shadow-2xl border border-peach-light/40">
            <Image
              src={gift.image}
              alt={gift.name}
              width={gift.width}
              height={gift.height}
              className="w-full h-auto"
              priority
            />
          </div>
        </div>
      </div>
    </section>
  );
}
