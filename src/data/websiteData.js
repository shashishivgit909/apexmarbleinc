export const websiteData = {
  company: {
    name: "Apex Marble Inc",
    legalName: "Apex Marble Inc",
    tagline: "Silicon Valley’s trusted name in natural stone",
    yearsExperience: "18 Years Experience",
    phone: "(408) 278-1300",
    phonePlain: "4082781300",
    email: "info@apexmarbleinc.com",
    address: "1740 Junction Ave Suite C, San Jose, CA 95112",
    mapsUrl: "#", // "https://maps.app.goo.gl/JxD65aphmuoetZN39"
    quoteUrl: "#", // "https://www.apexmarbleinc.com/contact#quote"
    headerLogo: "/images/logo.png",
    footerLogo: "/images/footer-logo.png",
    headerLogoRemote: "https://assets.zyrosite.com/A1az8Ze6q1IGrDxp/apex-marble-large-logo-6mb-1-mnl4V0jzE2FVD9W3.png",
    footerLogoRemote: "https://assets.zyrosite.com/A1az8Ze6q1IGrDxp/unnamed-3-ZU59H5BSS3fAlm9D.png",
    copyright: "© 2025 Apex Marble Inc",
    trustedPillText: "Trusted by Silicon Valley Homeowners"
  },

  // All navigation headings and sub-pages routed to dedicated views
  navigation: [
    { id: "home", name: "Home", href: "/" },
    {
      id: "slabs",
      name: "Slabs",
      href: "/slabs",
      subItems: [
        { name: "Quartzite Slabs", href: "/quartzite-slabs" },
        { name: "Granite Slabs", href: "/granite-slabs" },
        { name: "Marble Slabs", href: "/marble-slabs" },
        { name: "Quartz Slabs", href: "/quartz-slabs" },
        { name: "Porcelain Slabs", href: "/porcelain-slabs" },
        { name: "Dekton Slabs", href: "/dekton-slabs" },
        { name: "Specialty Slabs", href: "/specialty-slabs" },
        { name: "Promotional Slabs", href: "/promotional-slabs" }
      ]
    },
    { id: "tiles", name: "Tiles", href: "/tiles" },
    {
      id: "pre-fab",
      name: "Pre-Fab",
      href: "/pre-fab",
      subItems: [
        { name: "Countertops", href: "/countertops" },
        { name: "ShowerPanels", href: "/showerpanels" }
      ]
    },
    { id: "flooring", name: "Flooring", href: "/flooring" },
    { id: "gallery", name: "Gallery", href: "/gallery" },
    { id: "about", name: "About", href: "/about" },
    { id: "faq", name: "FAQ", href: "/faq" },
    { id: "contact", name: "Contact", href: "/contact" }
  ],

  // 11 Official Apex Marble Hero Slides in exact order matching https://www.apexmarbleinc.com/
  heroSlides: [
    {
      id: 1,
      url: "/images/hero-6.jpg",
      alt: "Apex Marble End of Year In-Stock Quartz Clearance Sale — 35% OFF All In-Stock Quartz",
      title: "In-Stock Quartz Clearance Sale — 35% OFF",
      subtitle: "All in-stock quartz including Apex Quartz, Cambria, and Silestone"
    },
    {
      id: 2,
      url: "/images/hero-10.jpg",
      alt: "Apex Marble San Jose Quartz Slab Warehouse Inventory",
      title: "Expansive San Jose Warehouse",
      subtitle: "Thousands of full-size slabs curated for homeowners, designers, and builders"
    },
    {
      id: 3,
      url: "/images/hero-5.jpg",
      alt: "Apex Marble Warehouse White Veined Marble and Quartzite Slab Bundles",
      title: "Direct Quarry Slab Selection",
      subtitle: "Full bundles of hand-inspected marble and quartzite slabs in stock"
    },
    {
      id: 4,
      url: "/images/hero-4.jpg",
      alt: "Apex Marble Warehouse 1 Natural Stone Slab Showroom",
      title: "Apex Marble Warehouse 1",
      subtitle: "Walk our San Jose natural stone warehouse and hand-select your exact slab"
    },
    {
      id: 5,
      url: "/images/hero-11.jpg",
      alt: "Apex Marble Warehouse 1 Natural Stone Showroom Wide View",
      title: "Silicon Valley’s Trusted Stone Showroom",
      subtitle: "18 years of natural stone expertise at 1740 Junction Ave, San Jose"
    },
    {
      id: 6,
      url: "/images/hero-7.jpg",
      alt: "Apex Marble Warehouse Dark Veined and Warm Neutral Quartzite Slabs",
      title: "Signature Dark & Neutral Slabs",
      subtitle: "Over 250+ natural and engineered stone varieties ready for viewing"
    },
    {
      id: 7,
      url: "/images/hero-8.jpg",
      alt: "Warm Cream Veined Stone Waterfall Island, Backsplash & Range Hood",
      title: "Seamless Kitchen Architecture",
      subtitle: "Matched slabs across islands, backsplashes, and custom range hoods"
    },
    {
      id: 8,
      url: "/images/hero-1.jpg",
      alt: "Dramatic Black & White Veined Marble Waterfall Kitchen Island and Backsplash",
      title: "Dramatic Natural Stone Kitchens",
      subtitle: "Statement waterfall islands and full-height veined marble backsplashes"
    },
    {
      id: 9,
      url: "/images/hero-3.jpg",
      alt: "Architectural Grey & Gold Veined Stone Wine Bar Counter",
      title: "Architectural Stone Bars & Entertaining",
      subtitle: "Bespoke bookmatched surfaces for modern residential and commercial spaces"
    },
    {
      id: 10,
      url: "/images/hero-2.jpg",
      alt: "Exotic Green & Gold Quartzite Waterfall Island Kitchen",
      title: "Rare & Exotic Quartzite",
      subtitle: "Luminous natural movement crafted for luxury Silicon Valley residences"
    },
    {
      id: 11,
      url: "/images/hero-9.jpg",
      alt: "Bright White Calacatta Waterfall Kitchen Island with Garden View",
      title: "Timeless Calacatta Elegance",
      subtitle: "Mastercrafted luxury surfaces built to stand the test of time"
    }
  ],

  // 6 Exact Materials Cards from https://www.apexmarbleinc.com/
  materialsSection: {
    heading: "Premium Stone Materials",
    subheading: "Curated natural stones and engineered surfaces hand-selected for superior aesthetic beauty and performance",
    backgroundImage: "/images/bg-materials.webp",
    remoteBackgroundImage: "https://assets.zyrosite.com/A1az8Ze6q1IGrDxp/coastal-blue-colorful-kitchen-by-decorilla-1024x683-SVJY9nfXOcymV9fB.webp",
    items: [
      {
        id: "quartzite",
        title: "Quartzite",
        href: "/quartzite-slabs",
        image: "/images/material-quartzite.jpg",
        remoteImage: "https://lh3.googleusercontent.com/d/1qkLeyOh1IJorhZWDE0ugxHdbjHd600wR=w1200",
        description: "Harder than granite with the exotic look of marble. High resistance to scratching, UV fading, and acidic etching.",
        features: ["Exceptional Hardness", "Heat Resistant", "Dramatic Natural Veins"]
      },
      {
        id: "granite",
        title: "Granite",
        href: "/granite-slabs",
        image: "/images/material-granite.jpg",
        remoteImage: "https://lh3.googleusercontent.com/d/1FwDf1PHiWqkoIA6XOqqOcmY0WgsYA2uP=w1200",
        description: "An authentic classic known for enduring strength, dense mineral composition, and singular speckled aesthetics.",
        features: ["High Durability", "Low Maintenance", "Unique Crystallization"]
      },
      {
        id: "marble",
        title: "Marble",
        href: "/marble-slabs",
        image: "/images/material-marble.jpg",
        remoteImage: "https://lh3.googleusercontent.com/d/1jtVPHdUzoO15BDYqtyGbqojuXDtFdWFT=w1200",
        description: "The timeless standard of luxury with luminous depth and iconic flow, lending unmatched grandeur to any space.",
        features: ["Timeless Prestige", "Luminous Surface", "Natural Cool Touch"]
      },
      {
        id: "quartz",
        title: "Quartz",
        href: "/quartz-slabs",
        image: "/images/material-quartz.jpg",
        remoteImage: "https://lh3.googleusercontent.com/d/1brtNcaaI0A2M2DGEAVlVlaFIcSFMzNqy=w1200",
        description: "High-performance engineered stone combining pure crushed quartz with advanced polymers for non-porous durability.",
        features: ["Zero Sealing Required", "Stain Proof", "Uniform Aesthetics"]
      },
      {
        id: "porcelain",
        title: "Porcelain",
        href: "/porcelain-slabs",
        image: "/images/material-porcelain.jpg",
        remoteImage: "https://lh3.googleusercontent.com/d/1Nr5Z8jJLsNhjn42597SzzHFuJPZD30En=w1200",
        description: "Lightweight ultra-compact slabs with zero porosity, suitable for seamless floor-to-ceiling cladding and outdoor bars.",
        features: ["UV & Frost Proof", "Ultra Compact", "Large Format Sizing"]
      },
      {
        id: "pre-fab",
        title: "Pre-Fab",
        href: "/pre-fab",
        image: "/images/material-prefab.jpg",
        remoteImage: "https://lh3.googleusercontent.com/d/1RgdIRb_V150V-3Ec-6IthXFxANljBlzZ=w1200",
        description: "Pre-fabricated countertops with factory-milled edges ready for rapid turnaround, superior quality, and cost savings.",
        features: ["Factory Finished Edge", "Fast Turnaround", "Cost Effective"]
      }
    ]
  },

  // Timeless Elegance Section from https://www.apexmarbleinc.com/
  timelessSection: {
    heading: "Embrace Timeless Elegance",
    subheading: "Luxury Surfaces That Stand The Test Of Time",
    description: "Premium natural and engineered stone curated for enduring strength, architectural elegance, and lasting value.",
    highlights: [
      "Direct Quarry Selection",
      "Heat & Scratch Resistance",
      "Custom Precision Fabrication",
      "San Jose Showroom Stock"
    ],
    ctaText: "Contact us",
    ctaHref: "#main-site-footer",
    backgroundImage: "/images/bg-timeless.jpg",
    remoteBackgroundImage: "https://assets.zyrosite.com/A1az8Ze6q1IGrDxp/fap_nobu_b01_part06_zona_lavabo__85422-3GZitWAqe0WDJmME.jpg"
  },

  // 10 Exact Brand Partners from https://www.apexmarbleinc.com/
  partnersSection: {
    heading: "Our Industry Partners",
    altHeading: "Our Trusted Brand Partners",
    subheading: "Partnered with global leaders to provide premium guaranteed surfaces",
    backgroundImage: "/images/bg-partners.jpg",
    remoteBackgroundImage: "https://assets.zyrosite.com/A1az8Ze6q1IGrDxp/unnamed-4-LMRm4wMsLCfMa4cd.jpg",
    partners: [
      {
        name: "Gaia Flooring",
        href: "#brand-partners-section",
        image: "/images/partner-gaia.png",
        remoteImage: "https://lh3.googleusercontent.com/d/1o7yRgmu7hnwTXtGCDArE-QWHXAlEhz-x=w600"
      },
      {
        name: "Silestone by Cosentino",
        href: "#brand-partners-section",
        image: "/images/partner-silestone.png",
        remoteImage: "https://lh3.googleusercontent.com/d/1XaoSkRECzxLT3J1itCFFQPe_xO0wS9qw=w600"
      },
      {
        name: "Cambria",
        href: "#brand-partners-section",
        image: "/images/partner-cambria.png",
        remoteImage: "https://lh3.googleusercontent.com/d/14yPH1tRVX0iPd6JgAyOhDqGKi9H8FqyL=w600"
      },
      {
        name: "Caesarstone",
        href: "#brand-partners-section",
        image: "/images/partner-caesarstone.png",
        remoteImage: "https://lh3.googleusercontent.com/d/1IA5AO18Bo7CQ4B3zuI5L9RbS9jezqzII=w600"
      },
      {
        name: "Dekton by Cosentino",
        href: "#brand-partners-section",
        image: "/images/partner-dekton.png",
        remoteImage: "https://lh3.googleusercontent.com/d/1fWsnVsMKcFUyt7Dby_9veuFsN2gqPttu=w600"
      },
      {
        name: "MSI Surfaces",
        href: "#brand-partners-section",
        image: "/images/partner-msi.png",
        remoteImage: "https://lh3.googleusercontent.com/d/1zdnvJD-whKHm6bMmwi84_5Hv4oR1tE9H=w600"
      },
      {
        name: "Elysium Tiles",
        href: "#brand-partners-section",
        image: "/images/partner-elysium.png",
        remoteImage: "https://lh3.googleusercontent.com/d/1_MHCnpP1Cp3GmjOoF0a092_p6KKMVo7N=w600"
      },
      {
        name: "Natural Stone Resources",
        href: "#brand-partners-section",
        image: "/images/partner-nsr.png",
        remoteImage: "https://lh3.googleusercontent.com/d/1ozpZanvWzOxt66AfmpPAeHma1ZQLD_Pw=w600"
      },
      {
        name: "Pera Tile",
        href: "#brand-partners-section",
        image: "/images/partner-pera.png",
        remoteImage: "https://lh3.googleusercontent.com/d/13JGQ_zE39M8ZwTaVSIT6BwhwU79Du5Ak=w600"
      },
      {
        name: "Raphael Stone",
        href: "#brand-partners-section",
        image: "/images/partner-raphael.png",
        remoteImage: "https://lh3.googleusercontent.com/d/1h1HuWXiW-1ZwMLp6crkFnOWRRay9336P=w600"
      }
    ]
  },

  // About Section from https://www.apexmarbleinc.com/
  aboutSection: {
    ribbon: "18 Years Experience",
    welcomeText: "WELCOME TO APEX MARBLE",
    headline: "Silicon Valley’s trusted name\nin natural stone",
    paragraph: "Apex Marble offers premium, hand-selected marble and quartzite slabs sourced from prestigious quarries worldwide. Each piece is carefully inspected for quality, beauty, and durability to complement your design, lifestyle, and budget.",
    trustedPill: "Trusted by Silicon Valley Homeowners",
    ctaText: "Learn More",
    ctaHref: "#timeless-elegance-section",
    imageDriveId: "1p2to0bZCMFmYojUzzii0ZyrVNw6F_zww",
    imageUrl: "/images/about-showroom.jpg",
    remoteImageUrl: "https://lh3.googleusercontent.com/d/1p2to0bZCMFmYojUzzii0ZyrVNw6F_zww=w1200",
    stats: [
      { label: "Years Experience", value: "18+" },
      { label: "Slab Varieties", value: "250+" },
      { label: "Bay Area Projects", value: "3,500+" },
      { label: "Client Satisfaction", value: "100%" }
    ]
  },

  // Footer Section from https://www.apexmarbleinc.com/
  footerSection: {
    heading: "Customer Reviews & Socials",
    backgroundImage: "/images/bg-footer.jpg",
    remoteBackgroundImage: "https://assets.zyrosite.com/A1az8Ze6q1IGrDxp/unnamed-4-Hhcz7gI3i72xP9G3.jpg",
    reviews: [
      {
        name: "Yelp",
        stars: 4.5,
        ratingDisplay: "4.5 / 5",
        href: "https://www.yelp.com/biz/apex-marble-san-jose-4",
        platform: "yelp",
        actionText: "Yelp"
      },
      {
        name: "Google",
        stars: 4.8,
        ratingDisplay: "4.8 / 5",
        href: "https://share.google/fWhLZcLgvWNodNS9W",
        platform: "google",
        actionText: "Google"
      },
      {
        name: "Instagram",
        stars: null,
        ratingDisplay: "@apexmarbleinc",
        href: "https://www.instagram.com/apexmarbleinc",
        platform: "instagram",
        actionText: "Instagram"
      },
      {
        name: "Facebook",
        stars: null,
        ratingDisplay: "Follow Us",
        href: "https://www.facebook.com/apexmarbleinc",
        platform: "facebook",
        actionText: "Facebook"
      },
      {
        name: "YouTube",
        stars: null,
        ratingDisplay: "Videos & Tours",
        href: "https://youtube.com/@apexmarbleinc?si=JUVaqq-90tV1TG8x",
        platform: "youtube",
        actionText: "YouTube"
      }
    ]
  }
};
