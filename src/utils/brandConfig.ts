export const brandConfig = {
  siteName: "Farsight™",
  tagline: "PREDICTIVE VIRAL INTELLIGENCE™",
  heroHeading: "Know What Goes Viral. Before Everyone Else.",
  heroSubtext: "The only platform that goes from trend detection to a cinematic AI video with a complete launch strategy — in a single session.",
  ctaPrimary: "See What's Viral Right Now — Free",
  ctaSecondary: "Create Video",
  ctaLink: "/predict",
  ctaSecondaryLink: "/create-studio",
  logoUrl: "https://rgwqwhhhsopxfnlzlaer.supabase.co/storage/v1/object/public/Videos/logos/viral-brain-animated.mp4",
  logoType: "video" as const,
  heroLogoUrl: undefined,
  showHeroLogo: false,
  faviconUrl: "https://rgwqwhhhsopxfnlzlaer.supabase.co/storage/v1/object/public/blaze/logos/farsight_logo.png",
  watermarkDomain: "farsight.video",
  footerText: "\u00A9 2026 Ascension 1 Capital LLC. All Rights Reserved.",
  socialProof: "Scanning 50,000+ trends daily across 3 platforms",
  trustLine: "Free forever. No credit card required.",
  navLinks: [
    { label: "Predict",  href: "/predict",        icon: "TrendingUp"  },
    { label: "Watch",    href: "/watch",           icon: "Play"        },
    { label: "Create",   href: "/create-studio",   icon: "Zap"         },
    { label: "Pricing",  href: "/pricing",         icon: "CreditCard"  },
    { label: "B2B",      href: "/b2b",             icon: "Star"        },
  ],
  theme: { primary: '#0a0a1a', accent: '#3b82f6', secondary: '#06b6d4', glow: '#3b82f6' },
  seo: {
    title: "Farsight\u2122 \u2014 Predictive Viral Intelligence Engine",
    description: "Predict what goes viral before it does. AI-powered trend intelligence scanning Google Trends, TikTok, Instagram, and YouTube. Free to start.",
    ogTitle: "Predict What Goes Viral. Before It Does.",
    ogDescription: "AI-powered trend prediction across TikTok, Instagram, and YouTube. Free viral intelligence for content creators.",
    ogImage: "https://rgwqwhhhsopxfnlzlaer.supabase.co/storage/v1/object/public/brand-assets/og-viral-brain.png",
    url: "https://farsight.video",
  },
};

export function updateMetaTags() {
  const { seo, siteName } = brandConfig;

  document.title = seo.title;

  const metaTags: Record<string, string> = {
    'description': seo.description,
    'og-title': seo.ogTitle || seo.title,
    'og-description': seo.ogDescription || seo.description,
    'og-image': seo.ogImage,
    'og-url': seo.url,
    'og-site-name': siteName,
    'twitter-title': seo.ogTitle || seo.title,
    'twitter-description': seo.ogDescription || seo.description,
    'twitter-image': seo.ogImage,
    'twitter-url': seo.url,
  };

  Object.entries(metaTags).forEach(([id, content]) => {
    const element = document.getElementById(id);
    if (element) {
      if (element.hasAttribute('property')) {
        element.setAttribute('property', element.getAttribute('property')!);
        element.setAttribute('content', content);
      } else if (element.hasAttribute('name')) {
        element.setAttribute('content', content);
      }
    }
  });

  const descMeta = document.querySelector('meta[name="description"]');
  if (descMeta) {
    descMeta.setAttribute('content', seo.description);
  }

  const canonicalLink = document.querySelector('link[rel="canonical"]');
  if (canonicalLink) {
    canonicalLink.setAttribute('href', seo.url);
  }

  const favicon = document.getElementById('favicon');
  if (favicon) {
    favicon.setAttribute('href', brandConfig.faviconUrl);
  }
}
