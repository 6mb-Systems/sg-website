import type { NextConfig } from "next";
import path from "path";

/**
 * Content-Security-Policy — enforced.
 *
 * `'unsafe-inline'` is required today for:
 *   - styled-components (injects inline <style> tags at runtime)
 *   - framer-motion (inline style attrs on animated elements)
 *   - Next.js + the embedded Sanity Studio (runtime style injection)
 *   - Google Analytics gtag bootstrap (inline <Script> in app/layout)
 * These can be removed later by switching to a nonce-based CSP. Next 16's
 * middleware-nonce pattern would let us drop 'unsafe-inline' for scripts
 * (but not for styles, which styled-components still needs). That's a
 * future tightening pass; 'unsafe-inline' is acceptable today because
 * XSS sinks are locked down separately (HTML escaping in email bodies,
 * safeLinkHref in Portable Text, no dangerouslySetInnerHTML on user data).
 *
 * `'unsafe-eval'` is required by the embedded Sanity Studio runtime at
 * /studio. If Studio is ever moved to a separate subdomain we can drop it.
 *
 * If any real user report shows a CSP block on production, the fastest
 * mitigation is to rename this header back to
 * `Content-Security-Policy-Report-Only`, redeploy, then add the missing
 * host to the correct directive below.
 */
const cspDirectives: Record<string, string[]> = {
  "default-src": ["'self'"],
  "script-src": [
    "'self'",
    "'unsafe-inline'",
    "'unsafe-eval'",
    "https://www.googletagmanager.com",
    "https://www.google-analytics.com",
    "https://www.google.com/recaptcha/",
    "https://www.gstatic.com/recaptcha/",
    "https://cdn.sanity.io",
  ],
  "style-src": [
    "'self'",
    "'unsafe-inline'",
    "https://fonts.googleapis.com",
  ],
  "img-src": [
    "'self'",
    "data:",
    "blob:",
    "https://cdn.sanity.io",
    "https://www.google-analytics.com",
    "https://www.googletagmanager.com",
    "https://*.sanity.io",
  ],
  "font-src": [
    "'self'",
    "data:",
    "https://fonts.gstatic.com",
  ],
  "connect-src": [
    "'self'",
    "https://*.sanity.io",
    "https://cdn.sanity.io",
    "https://www.google-analytics.com",
    "https://region1.google-analytics.com",
    "https://*.googletagmanager.com",
    "https://www.google.com/recaptcha/",
  ],
  "frame-src": [
    "'self'",
    "https://www.google.com/recaptcha/",
    "https://recaptcha.google.com/recaptcha/",
    "https://www.youtube.com",
    "https://www.youtube-nocookie.com",
    // Office location embeds on /contact use the Google Maps embed URL.
    "https://maps.google.com",
    "https://www.google.com/maps/",
  ],
  "worker-src": ["'self'", "blob:"],
  "media-src": ["'self'", "https://cdn.sanity.io"],
  "object-src": ["'none'"],
  "base-uri": ["'self'"],
  "form-action": ["'self'"],
  "frame-ancestors": ["'self'"],
  "upgrade-insecure-requests": [],
};

/**
 * Unlisted November 2026 client newsletter.
 *
 * The shared link has to read exactly
 * www.superguardian.com.au/cybersecurityandyoursmsf — the email tells
 * trustees to check the address before they click.
 *
 * The PDF is ~17 MB, above Vercel's 4.5 MB function response limit, so it
 * is a static file with a rewrite rather than app/PDF/[file]/route.ts.
 * It is not linked from navigation, site search, or the sitemap.
 */
const CYBER_SMSF_NEWSLETTER_PATH = "/cybersecurityandyoursmsf";
const CYBER_SMSF_NEWSLETTER_FILE =
  "/client-updates/cyber-security-and-your-smsf-november-2026.pdf";

const cspValue = Object.entries(cspDirectives)
  .map(([directive, sources]) =>
    sources.length === 0 ? directive : `${directive} ${sources.join(" ")}`
  )
  .join("; ");

/**
 * Baseline security response headers applied to every route.
 */
const securityHeaders = [
  {
    key: "Content-Security-Policy",
    value: cspValue,
  },
  {
    // Force HTTPS for two years on this host and all subdomains.
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains; preload",
  },
  {
    // Disable MIME type sniffing so browsers honour our Content-Type.
    key: "X-Content-Type-Options",
    value: "nosniff",
  },
  {
    // Only same-origin framing is allowed. The embedded Sanity Studio lives
    // at /studio on the same origin so this is compatible.
    key: "X-Frame-Options",
    value: "SAMEORIGIN",
  },
  {
    // Send the origin on cross-origin requests and the full URL only for
    // same-origin navigations. Keeps internal paths out of external referers.
    key: "Referrer-Policy",
    value: "strict-origin-when-cross-origin",
  },
  {
    // Disable powerful browser features we don't use.
    key: "Permissions-Policy",
    value:
      "camera=(), microphone=(), geolocation=(), payment=(), usb=(), magnetometer=(), accelerometer=(), gyroscope=(), interest-cohort=(), browsing-topics=()",
  },
  {
    // Legacy XSS filter — modern browsers ignore it, but setting it to 0
    // disables a known vulnerable implementation in older Edge/IE.
    key: "X-XSS-Protection",
    value: "0",
  },
  {
    // Allow DNS prefetching for external assets (sanity CDN, fonts, GA).
    key: "X-DNS-Prefetch-Control",
    value: "on",
  },
];

const nextConfig: NextConfig = {
  // Don't leak the Next.js version in the X-Powered-By response header.
  poweredByHeader: false,

  // Turbopack otherwise picks the parent folder when another lockfile exists nearby
  // (e.g. pnpm-lock.yaml in `C:\Users\<you>` while this project uses npm).
  turbopack: {
    root: path.resolve(process.cwd()),
  },

  images: {
    // Next 16 only generates optimized variants for qualities listed here.
    // Profile photos on the "who we are" page request q=90, so it has to be
    // in the allow-list or Next refuses to serve the optimized image.
    qualities: [75, 90],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "cdn.sanity.io",
      },
    ],
  },

  async rewrites() {
    return {
      beforeFiles: [
        {
          source: CYBER_SMSF_NEWSLETTER_PATH,
          destination: CYBER_SMSF_NEWSLETTER_FILE,
        },
      ],
    };
  },

  async redirects() {
    return [
      {
        // Client Service Guide is offline (Dec 2026) pending review of the
        // booklet. Re-upload it to public/pdfs/Client-Service-Guide.pdf and
        // this legacy link works again.
        source: "/blog-pdfs/Client-Service-Guide.pdf",
        destination: "/pdfs/Client-Service-Guide.pdf",
        permanent: true,
      },
      // Superseded legal / engagement form PDFs
      {
        source: "/SG%20Forms/TermsandConditions.pdf",
        destination:
          "/SG%20Forms/Terms-and-Conditions-and-Service-Schedule-September-2026.pdf",
        permanent: true,
      },
      {
        source:
          "/SG%20Forms/Terms-and-Conditions-and-Service-Schedule-July-2026.pdf",
        destination:
          "/SG%20Forms/Terms-and-Conditions-and-Service-Schedule-September-2026.pdf",
        permanent: true,
      },
      {
        source:
          "/SG%20Forms/Terms-and-Conditions-and-Service-Schedule-August-2026.pdf",
        destination:
          "/SG%20Forms/Terms-and-Conditions-and-Service-Schedule-September-2026.pdf",
        permanent: true,
      },
      {
        source: "/PDF/Terms-and-Conditions-and-Service-Schedule-July-2026.pdf",
        destination:
          "/PDF/Terms-and-Conditions-and-Service-Schedule-September-2026.pdf",
        permanent: true,
      },
      {
        source: "/PDF/Terms-and-Conditions-and-Service-Schedule-August-2026.pdf",
        destination:
          "/PDF/Terms-and-Conditions-and-Service-Schedule-September-2026.pdf",
        permanent: true,
      },
      {
        source: "/SG%20Forms/SG-Direct-Debit-Agreement-2021.pdf",
        destination: "/SG%20Forms/Direct-Debit-Agreement-December-2026.pdf",
        permanent: true,
      },
      {
        // July 2026 Direct Debit Agreement superseded by November 2026
        // version (legal correction). Old link is embedded in the engagement
        // form, so keep it working.
        source: "/SG%20Forms/Direct-Debit-Agreement-July-2026.pdf",
        destination: "/SG%20Forms/Direct-Debit-Agreement-December-2026.pdf",
        permanent: true,
      },
      {
        // November 2026 Direct Debit Agreement superseded by December 2026
        // version. Keep the old link working for anything that embedded it.
        source: "/SG%20Forms/Direct-Debit-Agreement-November-2026.pdf",
        destination: "/SG%20Forms/Direct-Debit-Agreement-December-2026.pdf",
        permanent: true,
      },
      {
        source: "/PDF/Direct-Debit-Agreement-July-2026.pdf",
        destination: "/SG%20Forms/Direct-Debit-Agreement-December-2026.pdf",
        permanent: true,
      },
      {
        // July 2026 Privacy Policy superseded by December 2026 version. The
        // old links are embedded in the online application, so keep them
        // working.
        source: "/SG%20Forms/Privacy-Policy-July-2026.pdf",
        destination: "/SG%20Forms/Privacy-Policy-December-2026.pdf",
        permanent: true,
      },
      {
        source: "/PDF/Privacy%20Policy%20-%20July%202026.pdf",
        destination:
          "/PDF/Privacy%20Policy%20-%20SuperGuardian%20-%20December%202026.pdf",
        permanent: true,
      },
      {
        source: "/PDF/Privacy%20Policy%20-%20April%202026.pdf",
        destination:
          "/PDF/Privacy%20Policy%20-%20SuperGuardian%20-%20December%202026.pdf",
        permanent: true,
      },
      {
        // July 2026 FSG superseded by December 2026 version. The old links
        // are embedded in the online application, so keep them working.
        source: "/SG%20Forms/Financial-Services-Guide.pdf",
        destination: "/SG%20Forms/Financial-Services-Guide-December-2026.pdf",
        permanent: true,
      },
      {
        source: "/SG%20Forms/Financial-Services-Guide-July-2026.pdf",
        destination: "/SG%20Forms/Financial-Services-Guide-December-2026.pdf",
        permanent: true,
      },
      {
        source: "/PDF/Financial-Services-Guide-July-2026.pdf",
        destination: "/SG%20Forms/Financial-Services-Guide-December-2026.pdf",
        permanent: true,
      },
      {
        source:
          "/PDF/SG%20Direct%20Debit%20Authority%20Service%20Agreement%20-%202021.pdf",
        destination: "/SG%20Forms/Direct-Debit-Agreement-December-2026.pdf",
        permanent: true,
      },
      {
        // RFC 9116 canonical location is /.well-known/security.txt, but many
        // automated scanners still probe /security.txt at the root. Redirect
        // so both work and we don't get false-positive "missing security.txt"
        // reports from security scoring tools.
        source: "/security.txt",
        destination: "/.well-known/security.txt",
        permanent: true,
      },
      {
        // Legacy WordPress Knowledge Centre URLs (e.g. /knowledge-centre/in-the-press).
        source: "/knowledge-centre/:path*",
        destination: "/education",
        permanent: true,
      },
      {
        // Hive handouts QR code pointed at the old WordPress contact page.
        source: "/education/contact-us",
        destination: "/contact",
        permanent: true,
      },
      {
        // TBAR fact sheet was briefly on a mis-imported slug; canonical URL is below.
        source:
          "/education/smsf-expense-apportionment-and-insurances-are-you-claiming-the-right-expenses-2",
        destination: "/education/transfer-balance-account-reporting",
        permanent: true,
      },
    ];
  },

  async headers() {
    return [
      {
        // Apply baseline security headers to every route.
        source: "/:path*",
        headers: securityHeaders,
      },
      {
        // Keep the embedded Sanity Studio out of search engines. This is a
        // defence-in-depth layer on top of the `robots` metadata and robots.txt.
        source: "/studio/:path*",
        headers: [
          { key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" },
        ],
      },
      {
        // Unlisted newsletter. The address bar stays on the pretty path
        // (rewrite, not redirect) and the PDF opens in the browser.
        source: CYBER_SMSF_NEWSLETTER_PATH,
        headers: [
          { key: "Content-Type", value: "application/pdf" },
          {
            key: "Content-Disposition",
            value:
              'inline; filename="SuperGuardian-Cyber-Security-and-Your-SMSF-November-2026.pdf"',
          },
          { key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" },
          { key: "Cache-Control", value: "public, max-age=3600" },
        ],
      },
      {
        source: "/client-updates/:path*",
        headers: [
          { key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" },
        ],
      },
      {
        // Belt-and-braces: never let form / API responses be cached by CDNs,
        // intermediaries, or browsers. Each route also returns no-store, but
        // setting it here guarantees it for any future route under /api/*.
        source: "/api/:path*",
        headers: [
          { key: "Cache-Control", value: "no-store, max-age=0" },
          { key: "X-Robots-Tag", value: "noindex, nofollow" },
        ],
      },
    ];
  },
};

export default nextConfig;
