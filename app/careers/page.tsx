import type { Metadata } from "next";
import Image from "next/image";
import { Providers } from "@/components/Providers";
import { CareersApplicationForm } from "@/components/sections/careers/CareersApplicationForm";
import { PageHero } from "@/components/sections/shared/PageHero";
import { CTASection } from "@/components/sections/shared/CTASection";
import { FadeIn } from "@/components/ui/fade-in";

export const metadata: Metadata = {
  title: "Careers",
  description:
    "Join SuperGuardian in Adelaide or Melbourne. Apply for roles or express your interest through our careers form.",
};

/** Unified colour + perceived clarity: same filter on every mosaic tile (contrast helps edges read similarly; cannot fix true resolution differences between source files). */
const CAREER_MOSAIC_IMAGE_STYLE = {
  filter: "brightness(1.03) contrast(1.11) saturate(1.07)",
} as const;

/** Allowed by `images.qualities` in next.config — same on all tiles so JPEG/WebP encoding is consistent. */
const CAREER_MOSAIC_IMAGE_QUALITY = 90;

export default function CareersPage() {
  return (
    <Providers>
    <>
      <PageHero
        title="Careers at SuperGuardian"
        description={
          <>
            Join our team of specialists and help shape
            <br className="hidden md:block" />
            {" "}the future of SMSF administration in Australia
          </>
        }
      />

      {/* ── Photo Mosaic ─────────────────────────────────────────── */}
      <section className="bg-brand-blue-950 py-14 md:py-20">
        <div className="container-width">
          <FadeIn>
            <p className="text-brand-orange text-sm font-semibold uppercase tracking-widest mb-6">
              Life at SuperGuardian
            </p>
          </FadeIn>

          {/* Desktop mosaic: 3-col × 2-row + bottom strip */}
          <FadeIn delay={0.1}>
            <div
              className="hidden md:grid grid-cols-3 gap-3"
              style={{ gridTemplateRows: "260px 260px 280px" }}
            >
              {/* career_04 — large left, spans 2 rows (colour) */}
              <div className="col-span-2 row-span-2 relative overflow-hidden rounded-xl">
                <Image
                  src="/career_04_colour.jpg"
                  alt="SuperGuardian workspace"
                  fill
                  className="object-cover object-right"
                  style={CAREER_MOSAIC_IMAGE_STYLE}
                  sizes="66vw"
                  quality={CAREER_MOSAIC_IMAGE_QUALITY}
                  priority
                />
                <div className="absolute inset-0 bg-gradient-to-t from-brand-blue-950/50 to-transparent pointer-events-none" />
                <div className="absolute inset-0 pointer-events-none" style={{ background: "linear-gradient(135deg, rgba(255,255,255,0.14) 0%, transparent 50%)" }} />
              </div>

              {/* career_02 — top right (colour) */}
              <div className="relative overflow-hidden rounded-xl">
                <Image
                  src="/career_02_colour.jpg"
                  alt="SuperGuardian office"
                  fill
                  className="object-cover"
                  style={CAREER_MOSAIC_IMAGE_STYLE}
                  sizes="33vw"
                  quality={CAREER_MOSAIC_IMAGE_QUALITY}
                />
                <div className="absolute inset-0 pointer-events-none" style={{ background: "linear-gradient(135deg, rgba(255,255,255,0.14) 0%, transparent 50%)" }} />
              </div>

              {/* career_03 — bottom right (colour) */}
              <div className="relative overflow-hidden rounded-xl">
                <Image
                  src="/career_03_colour.jpg"
                  alt="SuperGuardian team collaboration"
                  fill
                  className="object-cover"
                  style={CAREER_MOSAIC_IMAGE_STYLE}
                  sizes="33vw"
                  quality={CAREER_MOSAIC_IMAGE_QUALITY}
                />
                <div className="absolute inset-0 pointer-events-none" style={{ background: "linear-gradient(135deg, rgba(255,255,255,0.14) 0%, transparent 50%)" }} />
              </div>

              {/* career_01 — bottom left (colour) */}
              <div className="relative overflow-hidden rounded-xl">
                <Image
                  src="/career_01_colour.png"
                  alt="SuperGuardian team"
                  fill
                  className="object-cover object-[center_30%]"
                  style={CAREER_MOSAIC_IMAGE_STYLE}
                  sizes="33vw"
                  quality={CAREER_MOSAIC_IMAGE_QUALITY}
                />
                <div className="absolute inset-0 pointer-events-none" style={{ background: "linear-gradient(135deg, rgba(255,255,255,0.14) 0%, transparent 50%)" }} />
              </div>

              {/* career_06 — bottom right wide (colour) */}
              <div className="col-span-2 relative overflow-hidden rounded-xl">
                <Image
                  src="/career_06_colour.jpg"
                  alt="SuperGuardian culture"
                  fill
                  className="object-cover object-[center_30%]"
                  style={CAREER_MOSAIC_IMAGE_STYLE}
                  sizes="66vw"
                  quality={CAREER_MOSAIC_IMAGE_QUALITY}
                />
                <div className="absolute inset-0 bg-gradient-to-r from-brand-blue-950/40 to-transparent pointer-events-none" />
                <div className="absolute inset-0 pointer-events-none" style={{ background: "linear-gradient(135deg, rgba(255,255,255,0.14) 0%, transparent 50%)" }} />
              </div>
            </div>
          </FadeIn>

          {/* Mobile layout: stacked grid */}
          <FadeIn delay={0.1}>
            <div className="md:hidden grid grid-cols-2 gap-2">
              <div className="col-span-2 relative overflow-hidden rounded-xl" style={{ height: "240px" }}>
                <Image src="/career_04_colour.jpg" alt="SuperGuardian workspace" fill className="object-cover" style={CAREER_MOSAIC_IMAGE_STYLE} sizes="(max-width: 768px) 100vw, 0px" quality={CAREER_MOSAIC_IMAGE_QUALITY} priority />
                <div className="absolute inset-0 pointer-events-none" style={{ background: "linear-gradient(135deg, rgba(255,255,255,0.14) 0%, transparent 50%)" }} />
              </div>
              {[
                { src: "/career_02_colour.jpg", alt: "SuperGuardian office" },
                { src: "/career_03_colour.jpg", alt: "SuperGuardian collaboration" },
                { src: "/career_01_colour.png", alt: "SuperGuardian team" },
                { src: "/career_06_colour.jpg", alt: "SuperGuardian culture" },
              ].map(({ src, alt }) => (
                <div key={src} className="relative overflow-hidden rounded-xl" style={{ height: "150px" }}>
                  <Image src={src} alt={alt} fill className="object-cover" style={CAREER_MOSAIC_IMAGE_STYLE} sizes="(max-width: 768px) 50vw, 0px" quality={CAREER_MOSAIC_IMAGE_QUALITY} />
                  <div className="absolute inset-0 pointer-events-none" style={{ background: "linear-gradient(135deg, rgba(255,255,255,0.14) 0%, transparent 50%)" }} />
                </div>
              ))}
            </div>
          </FadeIn>
        </div>
      </section>

      {/* ── Why Work With Us ─────────────────────────────────────── */}
      <section className="section-padding bg-white">
        <div className="container-width">

          {/* Intro: oversized stat + text */}
          <div className="grid md:grid-cols-2 gap-10 md:gap-16 items-center mb-10 md:mb-6">
            <FadeIn direction="right">
              <div className="flex flex-col gap-1.5 md:gap-2">
                <p
                  className="m-0 font-bold leading-none text-brand-blue select-none tracking-tight"
                  style={{
                    fontSize: "clamp(2.75rem, 9vw, 5rem)",
                    opacity: 0.1,
                  }}
                >
                  Est. 2002
                </p>
                <div>
                  <p className="m-0 text-4xl md:text-5xl font-bold text-brand-blue leading-tight text-pretty">
                    decades of SMSF experience
                  </p>
                  <div className="mt-5 h-1 w-14 bg-brand-orange rounded-full" />
                </div>
              </div>
            </FadeIn>

            <FadeIn direction="left" delay={0.15}>
              <div>
                <h2 className="text-2xl font-bold text-brand-blue mb-4">
                  Why work with us?
                </h2>
                <p className="text-gray-600 leading-relaxed">
                  SuperGuardian is a specialist self-managed super fund (SMSF) Administrator,
                  delivering premium administration services to Accountants, Financial Advisers
                  and Trustees, with a focus on personalised support, expertise and quality service.
                </p>
                <p className="mt-4 text-gray-600 leading-relaxed">
                  We are always on the lookout for talented, motivated individuals to join our team in
                  Adelaide and Melbourne. We offer a supportive, flexible and rewarding environment
                  where your professional development is a priority.
                </p>
              </div>
            </FadeIn>
          </div>
        </div>
      </section>

      <section className="section-padding bg-gray-50">
        <div className="container-width">
          <div className="mx-auto max-w-2xl lg:max-w-3xl">
            <CareersApplicationForm />
          </div>
        </div>
      </section>

      <CTASection
        title="Ready to join the team?"
        description={
          <>
            Check out our SEEK profile for all the latest
            <br className="hidden md:block" />
            {" "}career opportunities at SuperGuardian
          </>
        }
        primaryButtonText="View on SEEK"
        primaryButtonHref="https://www.seek.com.au/SuperGuardian-jobs"
        isExternal={true}
      />
    </>
    </Providers>
  );
}
