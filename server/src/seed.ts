import {
  User,
  Category,
  Collection,
  Product,
  Order,
  Coupon,
  Review,
  AuditLog,
  SiteSettings,
} from './models/index.js';
import { hashPassword } from './utils/crypto.js';
import { connectDatabase, disconnectDatabase } from './config/db.js';

export async function seedDatabase(forceReset = false): Promise<void> {
  const existingProductsCount = await Product.countDocuments();
  if (existingProductsCount > 0 && !forceReset) {
    return;
  }

  if (forceReset) {
    await Promise.all([
      User.deleteMany({}),
      Category.deleteMany({}),
      Collection.deleteMany({}),
      Product.deleteMany({}),
      Order.deleteMany({}),
      Coupon.deleteMany({}),
      Review.deleteMany({}),
      AuditLog.deleteMany({}),
      SiteSettings.deleteMany({}),
    ]);
  }

  // 1. Seed Site Settings
  await SiteSettings.create({
    brandName: 'AURELIA ATELIER',
    announcementText: 'COMPLIMENTARY ARMORED WHITE-GLOVE COURIER ON ALL ATELIER ORDERS ABOVE ₹25,000',
    announcementEnabled: true,
    freeShippingThreshold: 25000,
    gstRatePercent: 18,
    conciergeEmail: 'concierge@aurelia.luxury',
    conciergePhone: '+91 (22) 6690-8800',
    featuredCollectionSlug: 'the-obsidian-series',
    maintenanceMode: false,
  });

  // 2. Seed Users (Admin + Customer)
  const adminUser = await User.create({
    email: 'admin@aurelia.luxury',
    passwordHash: hashPassword('AureliaAdmin!2026'),
    name: 'Julian Vance — Chief Curator',
    phone: '+91 98200 11000',
    role: 'admin',
    tier: 'Collector Tier',
    mfaEnabled: false,
    addresses: [
      {
        id: 'addr_admin_1',
        label: 'Aurelia Flagship Salon',
        fullName: 'Julian Vance',
        phone: '+91 98200 11000',
        line1: 'Level 14, The Obsidian Tower, Worli Sea Face',
        line2: 'Private Vault Suite 4B',
        city: 'Mumbai',
        state: 'Maharashtra',
        postalCode: '400018',
        country: 'India',
        isDefault: true,
      },
    ],
    wishlist: ['aether-one-spatial-headphones', 'lumina-pro-6k-reference-monolith'],
  });

  const customerUser = await User.create({
    email: 'elena.vance@aurelia.luxury',
    passwordHash: hashPassword('CustomerPass!2026'),
    name: 'Elena Vance',
    phone: '+91 98201 77890',
    role: 'customer',
    tier: 'Private Client',
    mfaEnabled: false,
    addresses: [
      {
        id: 'addr_elena_1',
        label: 'Malabar Hill Residence',
        fullName: 'Elena Vance',
        phone: '+91 98201 77890',
        line1: '24 Carmichael Road, Penthouse South',
        line2: 'Near Pedder Road Sanctuary',
        city: 'Mumbai',
        state: 'Maharashtra',
        postalCode: '400026',
        country: 'India',
        isDefault: true,
      },
      {
        id: 'addr_elena_2',
        label: 'Architectural Studio',
        fullName: 'Elena Vance',
        phone: '+91 98201 77890',
        line1: '88 Lavelle Road, Suite 900',
        line2: '',
        city: 'Bengaluru',
        state: 'Karnataka',
        postalCode: '560001',
        country: 'India',
        isDefault: false,
      },
    ],
    wishlist: [
      'aether-one-spatial-headphones',
      'chronos-atelier-horizon-watch',
      'clavier-no-4-mechanical-instrument',
    ],
  });

  // 3. Seed 5 Categories
  const categoriesData = [
    {
      name: 'Acoustics',
      slug: 'acoustics',
      description: 'Planar magnetic reference headphones and omnidirectional acoustic vessels sculpted from solid metal.',
      heroImage: '/images/products/aether-one-headphones.jpg',
      order: 1,
    },
    {
      name: 'Horology',
      slug: 'horology',
      description: 'Grade-5 titanium biometric chronographs engineered with sapphire crystal and micro-rotor telemetry.',
      heroImage: '/images/products/chronos-atelier-watch.jpg',
      order: 2,
    },
    {
      name: 'Displays',
      slug: 'displays',
      description: '6K micro-LED reference monoliths balanced on hand-carved Roman travertine and CNC aluminum.',
      heroImage: '/images/products/lumina-pro-display.jpg',
      order: 3,
    },
    {
      name: 'Atelier Desk',
      slug: 'atelier-desk',
      description: 'Gasket-mounted brass mechanical instruments and zero-latency drafting tools for architectural studios.',
      heroImage: '/images/products/key-atelier-board.jpg',
      order: 4,
    },
    {
      name: 'Power & Objects',
      slug: 'power-and-objects',
      description: 'Inductive power monoliths and curated collector ensembles designed for generational permanence.',
      heroImage: '/images/products/power-monolith-dock.jpg',
      order: 5,
    },
  ];
  await Category.insertMany(categoriesData);

  // 4. Seed 3 Collections
  const collectionsData = [
    {
      name: 'The Obsidian Series',
      slug: 'the-obsidian-series',
      subtitle: 'MONOLITHIC GRADE-5 TITANIUM & MATTE BASALT',
      description:
        'An exploration of acoustic silence and zero-reflective PVD titanium finishes designed for nocturnal architectural studios.',
      heroImage: '/images/products/hero-flagship.jpg',
      featuredProductSlugs: [
        'aether-one-spatial-headphones',
        'lumina-pro-6k-reference-monolith',
        'clavier-no-4-mechanical-instrument',
      ],
      accentColor: '#C8A96A',
    },
    {
      name: 'Champagne & Travertine',
      slug: 'champagne-and-travertine',
      subtitle: 'WARM ARCHITECTURAL STONE & BRUSHED GOLD',
      description:
        'Hand-selected porous Roman travertine paired with warm PVD champagne brass for tactile warmth on the executive desk.',
      heroImage: '/images/products/sonos-sphere-speaker.jpg',
      featuredProductSlugs: [
        'sonos-sphere-acoustic-vessel',
        'monolith-tri-coil-travertine-dock',
        'stylus-prime-drafting-instrument',
      ],
      accentColor: '#D6B87C',
    },
    {
      name: 'Flagship Studio 2026',
      slug: 'flagship-studio-2026',
      subtitle: 'NUMBERED ARCHIVAL INSTRUMENTS',
      description:
        'Our complete numbered reference ecosystem calibrated in Geneva and Mumbai for discerning private collectors.',
      heroImage: '/images/products/lumina-pro-display.jpg',
      featuredProductSlugs: [
        'aurelia-flagship-desk-ensemble',
        'chronos-atelier-horizon-watch',
        'aether-one-spatial-headphones',
      ],
      accentColor: '#E5D3B3',
    },
  ];
  await Collection.insertMany(collectionsData);

  // 5. Seed 8 Flagship Luxury Products
  const productsData = [
    {
      name: 'Aether One Spatial Headphones',
      slug: 'aether-one-spatial-headphones',
      subtitle: 'CNC Grade-5 Titanium Planar Magnetic Reference Instrument',
      shortDescription:
        'Machined from solid billets of Grade-5 titanium with 50mm beryllium-coated planar magnetic transducers and 48-hour lossless studio endurance.',
      description:
        'Engineered over thirty-six months in our acoustic laboratory, the Aether One rejects disposable plastics in favor of CNC-milled titanium earcups, full-grain aniline lambskin memory cushions, and an ultra-low-distortion planar magnetic array. Every unit is individually laser-serialized and accompanied by an acoustic calibration certificate.',
      category: 'Acoustics',
      collectionSlug: 'the-obsidian-series',
      basePrice: 84900,
      compareAtPrice: 92000,
      currency: 'INR',
      sku: 'AUR-AET-01',
      rating: 4.95,
      reviewCount: 42,
      isFeatured: true,
      isNewLaunch: true,
      heroImage: '/images/products/aether-one-headphones.jpg',
      gallery: [
        '/images/products/aether-one-headphones.jpg',
        '/images/products/hero-flagship.jpg',
        '/images/products/sonos-sphere-speaker.jpg',
      ],
      finishVariants: [
        {
          id: 'obsidian-titanium',
          name: 'Obsidian Titanium',
          colorHex: '#18181B',
          priceDelta: 0,
          stock: 18,
          skuSuffix: 'OBS',
          image: '/images/products/aether-one-headphones.jpg',
        },
        {
          id: 'champagne-gold',
          name: 'Champagne Gold',
          colorHex: '#C8A96A',
          priceDelta: 4500,
          stock: 11,
          skuSuffix: 'CHP',
          image: '/images/products/aether-one-headphones.jpg',
        },
        {
          id: 'alabaster-silver',
          name: 'Alabaster Silver',
          colorHex: '#E4E2DD',
          priceDelta: 2500,
          stock: 14,
          skuSuffix: 'ALB',
          image: '/images/products/aether-one-headphones.jpg',
        },
      ],
      specVariants: [
        {
          id: 'standard-planar',
          label: 'Planar Magnetic 50mm (Standard Cable)',
          groupName: 'Acoustic Package',
          priceDelta: 0,
          stock: 25,
          badge: 'Included',
        },
        {
          id: 'balanced-silver-dac',
          label: 'Planar 50mm + OCC Silver Balanced DAC Cable',
          groupName: 'Acoustic Package',
          priceDelta: 9500,
          stock: 12,
          badge: 'Audiophile Grade',
        },
      ],
      highlights: [
        '50mm Beryllium-vapor planar magnetic transducers (5Hz – 55,000Hz)',
        '48-hour continuous active acoustic isolation battery architecture',
        'Zero-hinge monolithic Grade-5 Titanium headband with lambskin wrap',
        'Dual-DSP lossless USB-C & Ultra-Wideband wireless transmission',
      ],
      specs: [
        { label: 'Transducer Architecture', value: '50mm Planar Magnetic with N55 Neodymium Array' },
        { label: 'Frequency Response', value: '5 Hz – 55,000 Hz (THD < 0.04% @ 1kHz)' },
        { label: 'Chassis Material', value: '5-Axis CNC Grade-5 Titanium & Anodized Brass' },
        { label: 'Battery Autonomy', value: '48 Hours ANC Active / 64 Hours Pure Passive-DAC' },
        { label: 'Weight', value: '365g (Balanced Zero-Pressure Distribution)' },
      ],
      storySections: [
        {
          title: 'Sculpted From Solid Billets, Never Molded',
          subtitle: 'METALLURGICAL PRECISION',
          body: 'Each earcup begins as a 1.4kg block of aerospace titanium, milled over 4.5 hours to eliminate micro-resonances and standing acoustic waves.',
          metricLabel: 'Acoustic Damping',
          metricValue: '-46 dB',
        },
        {
          title: 'Beryllium Planar Transducers',
          subtitle: 'TRANSIENT ACCURACY',
          body: 'Our 1.8-micron diaphragm reacts four times faster than conventional dynamic drivers, rendering breath, room decay, and orchestral timber with holographic realism.',
          metricLabel: 'Total Harmonic Distortion',
          metricValue: '< 0.04%',
        },
      ],
      careInstructions: 'Condition lambskin ear cushions every 6 months with Aurelia botanical balm.',
      warrantyYears: 5,
      shippingEstimate: 'Dispatched within 24 hours in a serialized aluminum flight case',
    },
    {
      name: 'Chronos Atelier Horizon Watch',
      slug: 'chronos-atelier-horizon-watch',
      subtitle: 'Biometric Horology in Grade-5 Titanium & Domed Sapphire',
      shortDescription:
        'A hybrid mechanical-optical timepiece combining Swiss micro-rotor aesthetics with invisible sub-dermal biometric telemetry and a 14-day power reserve.',
      description:
        'The Chronos Atelier Horizon bridges haute horlogerie and silent ambient computing. Beneath its anti-reflective box-domed sapphire crystal lies an physical sunray dial with Super-LumiNova indices and a concealed micro-OLED aperture that surfaces notifications and HRV recovery metrics only when summoned by wrist rotation.',
      category: 'Horology',
      collectionSlug: 'flagship-studio-2026',
      basePrice: 129000,
      compareAtPrice: 142000,
      currency: 'INR',
      sku: 'AUR-CHR-02',
      rating: 4.92,
      reviewCount: 29,
      isFeatured: true,
      isNewLaunch: true,
      heroImage: '/images/products/chronos-atelier-watch.jpg',
      gallery: [
        '/images/products/chronos-atelier-watch.jpg',
        '/images/products/hero-flagship.jpg',
      ],
      finishVariants: [
        {
          id: 'brushed-titanium',
          name: 'Brushed Titanium',
          colorHex: '#52525B',
          priceDelta: 0,
          stock: 14,
          skuSuffix: 'BTI',
          image: '/images/products/chronos-atelier-watch.jpg',
        },
        {
          id: 'champagne-bezel',
          name: 'Champagne Bezel',
          colorHex: '#C8A96A',
          priceDelta: 8500,
          stock: 9,
          skuSuffix: 'CHB',
          image: '/images/products/chronos-atelier-watch.jpg',
        },
        {
          id: 'midnight-carbon',
          name: 'Midnight Carbon',
          colorHex: '#141417',
          priceDelta: 6000,
          stock: 11,
          skuSuffix: 'MCB',
          image: '/images/products/chronos-atelier-watch.jpg',
        },
      ],
      specVariants: [
        {
          id: '41mm-atelier',
          label: '41mm Case Diameter',
          groupName: 'Case Dimension',
          priceDelta: 0,
          stock: 20,
          badge: 'Classic Fit',
        },
        {
          id: '44mm-chronograph',
          label: '44mm Sovereign Case',
          groupName: 'Case Dimension',
          priceDelta: 5500,
          stock: 14,
          badge: 'Extended Reserve',
        },
      ],
      highlights: [
        '14-day autonomous battery reserve with kinetic micro-assist',
        'Dual-side anti-reflective box sapphire crystal (9 Mohs hardness)',
        'Clinical-grade ECG, SpO2, skin temperature & circadian telemetry',
        '10 ATM (100m) hermetically sealed titanium crown architecture',
      ],
      specs: [
        { label: 'Case Architecture', value: 'Grade-5 Brushed Titanium with Exhibition Sapphire Back' },
        { label: 'Crystal', value: '2.2mm Box-Domed Sapphire with 7-Layer AR Coating' },
        { label: 'Water Resistance', value: '10 ATM / 100 Meters' },
        { label: 'Autonomy', value: '14 Days Full Telemetry / 45 Days Timepiece Mode' },
        { label: 'Strap System', value: 'FKM Vulcanized Fluoroelastomer & Barénia Calfskin Included' },
      ],
      storySections: [
        {
          title: 'Horological Restraint Meets Invisible Intelligence',
          subtitle: 'SWISS CASE ARCHITECTURE',
          body: 'No glowing screens in dark dining rooms. The Horizon presents pure mechanical hands until a deliberate 30-degree wrist turn awakens the hidden sapphire sub-aperture.',
          metricLabel: 'Power Reserve',
          metricValue: '14 Days',
        },
      ],
      careInstructions: 'Rinse in fresh water after saltwater exposure. Annual seal inspection complimentary.',
      warrantyYears: 5,
      shippingEstimate: 'Delivered in a walnut & brass collector winder box within 24 hours',
    },
    {
      name: 'Lumina Pro 6K Reference Monolith',
      slug: 'lumina-pro-6k-reference-monolith',
      subtitle: '32-Inch 6K Micro-LED Studio Reference Display on Roman Travertine',
      shortDescription:
        'True 10-bit 6016x3384 reference clarity housed in an ultra-thin CNC obsidian enclosure counterbalanced by a hand-honed Roman travertine architectural base.',
      description:
        'Designed for colorists, architects, and industrial designers who view their workspace as a gallery. The Lumina Pro pairs a 2,400-zone local dimming Micro-LED panel with an optically bonded nano-etched matte glass surface that scatters ambient glare without sacrificing D65 black levels.',
      category: 'Displays',
      collectionSlug: 'the-obsidian-series',
      basePrice: 289000,
      compareAtPrice: 315000,
      currency: 'INR',
      sku: 'AUR-LUM-03',
      rating: 4.98,
      reviewCount: 19,
      isFeatured: true,
      isNewLaunch: false,
      heroImage: '/images/products/lumina-pro-display.jpg',
      gallery: [
        '/images/products/lumina-pro-display.jpg',
        '/images/products/hero-flagship.jpg',
      ],
      finishVariants: [
        {
          id: 'anodized-obsidian',
          name: 'Anodized Obsidian',
          colorHex: '#18181B',
          priceDelta: 0,
          stock: 8,
          skuSuffix: 'OBS',
          image: '/images/products/lumina-pro-display.jpg',
        },
        {
          id: 'raw-titanium',
          name: 'Raw Titanium',
          colorHex: '#A1A1AA',
          priceDelta: 12000,
          stock: 6,
          skuSuffix: 'RTI',
          image: '/images/products/lumina-pro-display.jpg',
        },
      ],
      specVariants: [
        {
          id: 'travertine-sculpted-stand',
          label: 'Travertine Sculpted Stand',
          groupName: 'Mounting Architecture',
          priceDelta: 0,
          stock: 10,
          badge: 'Signature Base',
        },
        {
          id: 'vesa-studio-mount',
          label: 'VESA Precision Counterbalance Arm',
          groupName: 'Mounting Architecture',
          priceDelta: -8000,
          stock: 8,
          badge: 'Studio Rig',
        },
      ],
      highlights: [
        '32-inch 6K (6016 × 3384) 218 PPI Reference Micro-LED Panel',
        '99.8% DCI-P3 & 100% Adobe RGB factory hardware calibration (Delta E < 0.4)',
        'Nano-etched anti-reflective museum glass + Single-cable 140W Thunderbolt 5 hub',
        'Counterweighted solid Roman Travertine stone base with hidden cable conduit',
      ],
      specs: [
        { label: 'Resolution', value: '6016 × 3384 pixels (20.4 Million Pixels @ 120Hz ProMotion)' },
        { label: 'Peak Luminance', value: '1,600 nits Sustained HDR / 0.0005 nits True Black' },
        { label: 'Color Accuracy', value: 'Factory Calibrated Delta E < 0.4 (Individual Report Included)' },
        { label: 'Connectivity', value: '2× Thunderbolt 5 (140W PD), 1× DisplayPort 2.1, 4× USB-C 10Gbps' },
      ],
      storySections: [
        {
          title: 'Balanced on Quarried Roman Travertine',
          subtitle: 'ARCHITECTURAL GRAVITY',
          body: 'Each base is cut from Tivoli travertine slabs with unique natural mineral veining, grounding your digital canvas in 8.2 kilograms of timeless geological mass.',
          metricLabel: 'Color Accuracy',
          metricValue: 'ΔE < 0.4',
        },
      ],
      careInstructions: 'Use only the included dry optical microfiber pad on the nano-etched glass.',
      warrantyYears: 5,
      shippingEstimate: 'White-glove two-person installation within 48 hours',
    },
    {
      name: 'Sonos Sphere Acoustic Vessel',
      slug: 'sonos-sphere-acoustic-vessel',
      subtitle: '360-Degree Omnidirectional Spatial Audio Sculpture',
      shortDescription:
        'A 14-kilogram acoustic vessel spun from solid brass and acoustic wool that projects room-filling 360-degree spatial sound with zero sweet-spot limitations.',
      description:
        'Part architectural sculpture, part mastering-grade sound system. The Sonos Sphere houses seven custom neodymium drivers arranged in an upward-firing acoustic lens, adapting in real time to your room geometry via continuous ultrasonic impulse mapping.',
      category: 'Acoustics',
      collectionSlug: 'champagne-and-travertine',
      basePrice: 114000,
      compareAtPrice: 125000,
      currency: 'INR',
      sku: 'AUR-SPH-04',
      rating: 4.91,
      reviewCount: 31,
      isFeatured: true,
      isNewLaunch: false,
      heroImage: '/images/products/sonos-sphere-speaker.jpg',
      gallery: [
        '/images/products/sonos-sphere-speaker.jpg',
        '/images/products/aether-one-headphones.jpg',
      ],
      finishVariants: [
        {
          id: 'obsidian-bronze-mesh',
          name: 'Obsidian & Bronze Mesh',
          colorHex: '#27272A',
          priceDelta: 0,
          stock: 15,
          skuSuffix: 'OBM',
          image: '/images/products/sonos-sphere-speaker.jpg',
        },
        {
          id: 'alabaster-gold-mesh',
          name: 'Alabaster & Gold Mesh',
          colorHex: '#D6B87C',
          priceDelta: 6500,
          stock: 10,
          skuSuffix: 'AGM',
          image: '/images/products/sonos-sphere-speaker.jpg',
        },
      ],
      specVariants: [
        {
          id: 'single-vessel',
          label: 'Single Acoustic Vessel (360° Spatial)',
          groupName: 'Configuration',
          priceDelta: 0,
          stock: 18,
          badge: 'Standalone',
        },
        {
          id: 'stereo-matched-pair',
          label: 'Acoustically Matched Stereo Pair',
          groupName: 'Configuration',
          priceDelta: 98000,
          stock: 7,
          badge: 'Save ₹16,000',
        },
      ],
      highlights: [
        '650W Class-D GaN amplification across 7 discrete acoustic waveguides',
        'Real-time room boundary calibration via 4 far-field reference microphones',
        'AirPlay 3, Tidal Connect, Roon Ready, and optical TOSLINK inputs',
        'Spun solid brass acoustic reflector ring with Kvadrat acoustic textile',
      ],
      specs: [
        { label: 'Amplification', value: '650 Watts Total (GaN Ultra-Linear Class-D)' },
        { label: 'Low Frequency Extension', value: '24 Hz @ -3dB (Isobaric Dual-Subwoofer Core)' },
        { label: 'Enclosure Mass', value: '14.2 kg Damped Aluminum & Spun Brass' },
        { label: 'High-Res Streaming', value: '24-bit / 192kHz Lossless FLAC, DSD128, Dolby Atmos' },
      ],
      storySections: [
        {
          title: 'Holographic Soundstage in Any Architectural Volume',
          subtitle: 'OMNIDIRECTIONAL DISPERSION',
          body: 'Sound radiates upward into a hand-polished brass hyperboloid cone, dispersing a coherent 360-degree wave that turns every chair in the room into the sweet spot.',
          metricLabel: 'Amplifier Output',
          metricValue: '650W GaN',
        },
      ],
      careInstructions: 'Dust the brass acoustic lens with the included horsehair brush.',
      warrantyYears: 5,
      shippingEstimate: 'Dispatched within 24 hours via Armored White-Glove Courier',
    },
    {
      name: 'Clavier No. 4 Mechanical Instrument',
      slug: 'clavier-no-4-mechanical-instrument',
      subtitle: 'Gasket-Mounted Solid Brass & Anodized Aluminum Typing Instrument',
      shortDescription:
        'A 3.8kg CNC-machined mechanical keyboard featuring custom lubricated switches, PVD brass rotary encoder, and double-shot PBT ceramic-touch keycaps.',
      description:
        'Created for writers, engineers, and principals who spend ten hours a day at the keyboard. The Clavier No. 4 eliminates hollow plastic clatter with a leaf-spring Poron gasket mount, a hand-polished solid brass weight bar, and a rotary volume/timeline dial turning on Swiss ceramic ball bearings.',
      category: 'Atelier Desk',
      collectionSlug: 'the-obsidian-series',
      basePrice: 48500,
      compareAtPrice: 54000,
      currency: 'INR',
      sku: 'AUR-CLV-05',
      rating: 4.96,
      reviewCount: 54,
      isFeatured: true,
      isNewLaunch: true,
      heroImage: '/images/products/key-atelier-board.jpg',
      gallery: [
        '/images/products/key-atelier-board.jpg',
        '/images/products/stylus-prime-pen.jpg',
      ],
      finishVariants: [
        {
          id: 'obsidian-solid-brass',
          name: 'Obsidian & Solid Brass',
          colorHex: '#18181B',
          priceDelta: 0,
          stock: 22,
          skuSuffix: 'OBB',
          image: '/images/products/key-atelier-board.jpg',
        },
        {
          id: 'silver-champagne',
          name: 'Silver & Champagne',
          colorHex: '#D4D4D8',
          priceDelta: 2500,
          stock: 16,
          skuSuffix: 'SLC',
          image: '/images/products/key-atelier-board.jpg',
        },
      ],
      specVariants: [
        {
          id: 'tactile-silent',
          label: 'Aurelia Tactile Silent Switches (55g)',
          groupName: 'Switch Architecture',
          priceDelta: 0,
          stock: 24,
          badge: 'Most Popular',
        },
        {
          id: 'linear-silk',
          label: 'Krytox-Lubed Linear Silk Switches (45g)',
          groupName: 'Switch Architecture',
          priceDelta: 1500,
          stock: 14,
          badge: 'Fast Actuation',
        },
      ],
      highlights: [
        '3.8kg solid 6063 aluminum & CuZn39Pb3 brass acoustic chassis',
        'Swiss ceramic-bearing rotary dial for studio timeline & volume control',
        'Hot-swappable PCB with QMK/VIA programmable firmware & 4,000Hz polling',
        '6-month wireless battery life (8,000mAh) with braided LEMO-style cable',
      ],
      specs: [
        { label: 'Chassis Weight', value: '3,820g Unibody CNC Aluminum with Mirror Brass Through-Weight' },
        { label: 'Mounting Style', value: 'Isolated Leaf-Spring Beryllium Copper Gasket Mount' },
        { label: 'Connectivity', value: '1000Hz Sub-1ms Wireless, Bluetooth 5.3 (3 Hosts), LEMO Coiled USB-C' },
        { label: 'Keycap Profile', value: 'Custom Sculpted Ceramic-Infused PBT with Sublimated Legends' },
      ],
      storySections: [
        {
          title: 'The Acoustic Thock of 3.8 Kilograms of Brass',
          subtitle: 'TACTILE CADENCE',
          body: 'Every stabilizer is hand-tuned in our atelier with Krytox 205g0 so the spacebar falls with the damped, resonant precision of a concert grand piano key.',
          metricLabel: 'Chassis Mass',
          metricValue: '3.82 kg',
        },
      ],
      careInstructions: 'Includes forged brass keycap puller and switch maintenance kit.',
      warrantyYears: 5,
      shippingEstimate: 'Dispatched within 24 hours in velvet-lined presentation chest',
    },
    {
      name: 'Stylus Prime Drafting Instrument',
      slug: 'stylus-prime-drafting-instrument',
      subtitle: 'Machined Titanium Digital & Archival Ink Drafting Pen',
      shortDescription:
        'Dual-mode precision stylus and Schmidt archival rollerball crafted from fluted Grade-5 titanium with 8,192 levels of tilt-sensitive pressure.',
      description:
        'Weighted to the exact golden-ratio balance point in the hand, Stylus Prime transitions effortlessly between 8,192-level zero-latency sketching on tablet displays and archival liquid-ink signing on cotton rag paper via a magnetic interchangeable cartridge.',
      category: 'Atelier Desk',
      collectionSlug: 'champagne-and-travertine',
      basePrice: 24900,
      compareAtPrice: 28000,
      currency: 'INR',
      sku: 'AUR-STY-06',
      rating: 4.88,
      reviewCount: 37,
      isFeatured: false,
      isNewLaunch: false,
      heroImage: '/images/products/stylus-prime-pen.jpg',
      gallery: [
        '/images/products/stylus-prime-pen.jpg',
        '/images/products/key-atelier-board.jpg',
      ],
      finishVariants: [
        {
          id: 'matte-titanium',
          name: 'Matte Titanium',
          colorHex: '#71717A',
          priceDelta: 0,
          stock: 30,
          skuSuffix: 'MTI',
          image: '/images/products/stylus-prime-pen.jpg',
        },
        {
          id: 'brushed-champagne',
          name: 'Brushed Champagne',
          colorHex: '#C8A96A',
          priceDelta: 2000,
          stock: 19,
          skuSuffix: 'BCH',
          image: '/images/products/stylus-prime-pen.jpg',
        },
      ],
      specVariants: [
        {
          id: 'dual-core-edition',
          label: 'Digital Nib + Archival Ink Core + Travertine Pen Rest',
          groupName: 'Set Configuration',
          priceDelta: 0,
          stock: 35,
          badge: 'Complete Kit',
        },
      ],
      highlights: [
        '8,192 pressure levels with sub-millisecond pixel prediction',
        'Interchangeable Swiss rollerball module for physical paper signatures',
        'Inductive magnetic charging inside its solid walnut & travertine cradle',
        'Micro-fluted barrel grip milled to 0.01mm concentric tolerance',
      ],
      specs: [
        { label: 'Barrel Material', value: 'Grade-5 Micro-Fluted Titanium' },
        { label: 'Digital Latency', value: '0.8ms Ultra-Low Latency with 60° Tilt Recognition' },
        { label: 'Weight', value: '38g Balanced Center of Mass' },
        { label: 'Charging', value: 'Qi2 Magnetic Dock (30 Hours Continuous Sketching)' },
      ],
      storySections: [
        {
          title: 'From Paper Sketchbook to 6K Canvas Without Changing Instruments',
          subtitle: 'DUAL-MODALITY',
          body: 'Snap in the elastomer digital nib for architectural markups, or twist in the German ceramic rollerball cartridge to sign contracts.',
          metricLabel: 'Pressure Sensitivity',
          metricValue: '8,192 Levels',
        },
      ],
      careInstructions: 'Store horizontally on the included travertine desk rest.',
      warrantyYears: 5,
      shippingEstimate: 'Dispatched within 24 hours via Express Courier',
    },
    {
      name: 'Monolith Tri-Coil Travertine Dock',
      slug: 'monolith-tri-coil-travertine-dock',
      subtitle: 'Honed Roman Travertine & Solid Brass 3-in-1 Qi2 Power Sanctuary',
      shortDescription:
        'A 2.1kg block of porous Roman travertine and CNC brass that simultaneously powers your phone, timepiece, and headphones without thermal throttling.',
      description:
        'Most wireless chargers slide across the desk when you lift your phone. The Monolith Tri-Coil anchors your bedside or executive desk with 2.1 kilograms of natural stone and a motorized cryo-silent magnetic riser that elevates your handset to an ergonomic 60-degree viewing angle.',
      category: 'Power & Objects',
      collectionSlug: 'champagne-and-travertine',
      basePrice: 32500,
      compareAtPrice: 36000,
      currency: 'INR',
      sku: 'AUR-MON-07',
      rating: 4.94,
      reviewCount: 48,
      isFeatured: true,
      isNewLaunch: false,
      heroImage: '/images/products/power-monolith-dock.jpg',
      gallery: [
        '/images/products/power-monolith-dock.jpg',
        '/images/products/hero-flagship.jpg',
      ],
      finishVariants: [
        {
          id: 'roman-travertine-brass',
          name: 'Roman Travertine & Brass',
          colorHex: '#D6C7B2',
          priceDelta: 0,
          stock: 25,
          skuSuffix: 'RTB',
          image: '/images/products/power-monolith-dock.jpg',
        },
        {
          id: 'black-basalt-titanium',
          name: 'Black Basalt & Titanium',
          colorHex: '#27272A',
          priceDelta: 1500,
          stock: 19,
          skuSuffix: 'BBT',
          image: '/images/products/power-monolith-dock.jpg',
        },
      ],
      specVariants: [
        {
          id: 'gan-100w-included',
          label: 'With 100W Braided GaN Power Supply',
          groupName: 'Power Bundle',
          priceDelta: 0,
          stock: 40,
          badge: 'Complete',
        },
      ],
      highlights: [
        'Certified Qi2 15W MagSafe fast charging + Timepiece & Earcup pads',
        'Hand-selected natural Italian stone with micro-suede underside',
        'Passive solid-brass heatsink dissipates heat without cooling fans',
        'Zero-LED nocturnal sleep guarantee (no distracting standby lights)',
      ],
      specs: [
        { label: 'Materials', value: 'Quarried Italian Travertine / Basalt + CNC Solid Brass' },
        { label: 'Wireless Output', value: '15W Qi2 Primary + 7.5W Accessory + 5W Horology Puck' },
        { label: 'Mass', value: '2.15 kg One-Handed Detachment Weight' },
        { label: 'Included Cable', value: '2m Linen-Braided USB-C with 100W GaN Wall Adapter' },
      ],
      storySections: [
        {
          title: 'One-Handed Lift, Grounded by 2.1 Kilograms of Stone',
          subtitle: 'TACTILE RITUAL',
          body: 'Lift your phone with one hand without holding the base down. The sheer geological weight of honed stone keeps the Monolith planted.',
          metricLabel: 'Base Weight',
          metricValue: '2.15 kg',
        },
      ],
      careInstructions: 'Sealed with natural mineral wax at our atelier; wipe with dry cloth.',
      warrantyYears: 5,
      shippingEstimate: 'Dispatched within 24 hours via Express Courier',
    },
    {
      name: 'Aurelia Flagship Desk Ensemble',
      slug: 'aurelia-flagship-desk-ensemble',
      subtitle: 'Numbered Collector Suite: 6K Monolith, Aether One, Clavier No. 4 & Tri-Coil Dock',
      shortDescription:
        'Our complete numbered collector suite finished in matching serialized metal and stone, delivered and calibrated in your studio by an Aurelia Acoustic Engineer.',
      description:
        'Reserved for private collectors and architectural principals. The Aurelia Flagship Desk Ensemble unites the Lumina Pro 6K Reference Monolith, Aether One Spatial Headphones, Clavier No. 4 Mechanical Instrument, and Monolith Tri-Coil Dock—all laser-engraved with matching edition numbers from the same titanium batch.',
      category: 'Power & Objects',
      collectionSlug: 'flagship-studio-2026',
      basePrice: 465000,
      compareAtPrice: 515000,
      currency: 'INR',
      sku: 'AUR-ENS-08',
      rating: 5.0,
      reviewCount: 11,
      isFeatured: true,
      isNewLaunch: true,
      heroImage: '/images/products/hero-flagship.jpg',
      gallery: [
        '/images/products/hero-flagship.jpg',
        '/images/products/lumina-pro-display.jpg',
        '/images/products/aether-one-headphones.jpg',
        '/images/products/key-atelier-board.jpg',
      ],
      finishVariants: [
        {
          id: 'obsidian-collectors-edition',
          name: "Obsidian Collector's Edition",
          colorHex: '#18181B',
          priceDelta: 0,
          stock: 5,
          skuSuffix: 'OCE',
          image: '/images/products/hero-flagship.jpg',
        },
        {
          id: 'alabaster-studio-edition',
          name: 'Alabaster Studio Edition',
          colorHex: '#E5D3B3',
          priceDelta: 15000,
          stock: 4,
          skuSuffix: 'ASE',
          image: '/images/products/hero-flagship.jpg',
        },
      ],
      specVariants: [
        {
          id: 'white-glove-commissioning',
          label: 'Includes In-Studio Acoustic & Color Commissioning',
          groupName: 'Concierge Service',
          priceDelta: 0,
          stock: 9,
          badge: 'Complimentary VIP',
        },
      ],
      highlights: [
        'Matched serial numbers across all 4 flagship instruments (e.g., No. 042/100)',
        'Savings of ₹50,000 compared to individual instrument acquisition',
        'Includes Saddle-Stitched Italian Full-Grain Leather Desk Mat (120cm × 60cm)',
        'Priority 10-Year Collector Care & On-Site Replacement Guarantee',
      ],
      specs: [
        { label: 'Included Instruments', value: 'Lumina Pro 6K + Aether One + Clavier No. 4 + Monolith Dock' },
        { label: 'Edition Allocation', value: 'Strictly Limited to 100 Numbered Ensembles per Annum' },
        { label: 'Warranty Coverage', value: '10-Year Private Client On-Site Replacement Warranty' },
        { label: 'Delivery Method', value: 'Dedicated White-Glove Engineer Installation' },
      ],
      storySections: [
        {
          title: 'Four Instruments, OneUnified Metallurgical Batch',
          subtitle: 'COLLECTOR PROVENANCE',
          body: 'Every component in the Flagship Ensemble is anodized in the same bath to guarantee zero chromatic variance across your entire desk horizon.',
          metricLabel: 'Collector Warranty',
          metricValue: '10 Years',
        },
      ],
      careInstructions: 'Annual complimentary studio detailing by an Aurelia specialist.',
      warrantyYears: 10,
      shippingEstimate: 'Scheduled White-Glove Commissioning within 48 hours',
    },
  ];

  const createdProducts = await Product.insertMany(productsData);

  // 6. Seed 3 Active Coupons
  await Coupon.insertMany([
    {
      code: 'AURELIA10',
      description: '10% Private Atelier Privilege (up to ₹15,000 savings)',
      discountType: 'percentage',
      discountValue: 10,
      minOrderAmount: 20000,
      maxDiscountAmount: 15000,
      usageLimit: 500,
      usedCount: 38,
      isActive: true,
      expiresAt: new Date('2027-12-31T23:59:59Z'),
    },
    {
      code: 'ATELIER5000',
      description: '₹5,000 Complimentary Collector Credit on orders above ₹50,000',
      discountType: 'fixed',
      discountValue: 5000,
      minOrderAmount: 50000,
      usageLimit: 300,
      usedCount: 19,
      isActive: true,
      expiresAt: new Date('2027-12-31T23:59:59Z'),
    },
    {
      code: 'PRIVATEVIP',
      description: '15% Collector Circle Invitation Privilege (up to ₹35,000 savings)',
      discountType: 'percentage',
      discountValue: 15,
      minOrderAmount: 80000,
      maxDiscountAmount: 35000,
      usageLimit: 100,
      usedCount: 7,
      isActive: true,
      expiresAt: new Date('2027-12-31T23:59:59Z'),
    },
  ]);

  // 7. Seed Verified Reviews for Products
  const reviewsToInsert = [
    {
      productId: createdProducts[0]._id,
      productSlug: 'aether-one-spatial-headphones',
      userId: customerUser._id,
      authorName: 'Elena Vance, Principal Architect',
      authorTier: 'Private Client',
      rating: 5,
      title: 'Unmatched planar clarity and genuine titanium cold-to-the-touch craft',
      comment:
        'I replaced my studio focal monitors with the Aether One for late-night blueprint sessions. The sub-bass extension and zero clamping fatigue are extraordinary.',
      finishPurchased: 'Obsidian Titanium',
      isVerifiedPurchase: true,
    },
    {
      productId: createdProducts[0]._id,
      productSlug: 'aether-one-spatial-headphones',
      authorName: 'Vikramaditya Singhania',
      authorTier: 'Collector Tier',
      rating: 5,
      title: 'The Champagne Gold PVD finish belongs in a modern art museum',
      comment:
        'Arrived in a serialized aluminum flight case within 18 hours in Mumbai. The OCC silver DAC cable brings out micro-details I never heard before.',
      finishPurchased: 'Champagne Gold',
      isVerifiedPurchase: true,
    },
    {
      productId: createdProducts[1]._id,
      productSlug: 'chronos-atelier-horizon-watch',
      authorName: 'Dr. Aarav Mehta',
      authorTier: 'Private Client',
      rating: 5,
      title: 'Finally, biometric telemetry without looking like a plastic wrist computer',
      comment:
        'Wore it to Geneva and nobody guessed it tracks HRV and sleep stages until I rotated my wrist to reveal the sapphire sub-dial.',
      finishPurchased: 'Brushed Titanium',
      isVerifiedPurchase: true,
    },
    {
      productId: createdProducts[2]._id,
      productSlug: 'lumina-pro-6k-reference-monolith',
      authorName: 'Kabir Oberoi — Film Colorist',
      authorTier: 'Collector Tier',
      rating: 5,
      title: 'True reference blacks and the Roman travertine base is breathtaking',
      comment:
        'Calibrated to Delta E 0.31 out of the crate. The travertine foot anchors my entire studio desk.',
      finishPurchased: 'Anodized Obsidian',
      isVerifiedPurchase: true,
    },
    {
      productId: createdProducts[4]._id,
      productSlug: 'clavier-no-4-mechanical-instrument',
      userId: customerUser._id,
      authorName: 'Elena Vance',
      authorTier: 'Private Client',
      rating: 5,
      title: 'Typing on 3.8kg of solid brass spoils you for every other keyboard',
      comment:
        'The Swiss ceramic rotary dial and gasket mount make drafting long specifications an absolute joy.',
      finishPurchased: 'Obsidian & Solid Brass',
      isVerifiedPurchase: true,
    },
  ];
  await Review.insertMany(reviewsToInsert);

  // 8. Seed Past Orders for Elena Vance (so Order History, Tracking & Returns work immediately!)
  await Order.insertMany([
    {
      orderNumber: 'AUR-2026-8841',
      idempotencyKey: 'seed-order-8841',
      userId: customerUser._id,
      customerEmail: customerUser.email,
      customerName: customerUser.name,
      customerPhone: customerUser.phone || '+91 98201 77890',
      isGuest: false,
      items: [
        {
          productId: String(createdProducts[0]._id),
          productSlug: 'aether-one-spatial-headphones',
          name: 'Aether One Spatial Headphones',
          heroImage: '/images/products/aether-one-headphones.jpg',
          sku: 'AUR-AET-01-OBS',
          finishId: 'obsidian-titanium',
          finishName: 'Obsidian Titanium',
          specId: 'standard-planar',
          specLabel: 'Planar Magnetic 50mm (Standard Cable)',
          quantity: 1,
          unitPrice: 84900,
          lineTotal: 84900,
        },
        {
          productId: String(createdProducts[6]._id),
          productSlug: 'monolith-tri-coil-travertine-dock',
          name: 'Monolith Tri-Coil Travertine Dock',
          heroImage: '/images/products/power-monolith-dock.jpg',
          sku: 'AUR-MON-07-RTB',
          finishId: 'roman-travertine-brass',
          finishName: 'Roman Travertine & Brass',
          specId: 'gan-100w-included',
          specLabel: 'With 100W Braided GaN Power Supply',
          quantity: 1,
          unitPrice: 32500,
          lineTotal: 32500,
        },
      ],
      shippingAddress: customerUser.addresses[0],
      billingAddress: customerUser.addresses[0],
      shippingMethod: 'concierge',
      paymentMethod: 'razorpay',
      paymentGateway: 'razorpay',
      subtotal: 117400,
      discountTotal: 11740,
      couponCode: 'AURELIA10',
      taxTotal: 19019,
      shippingTotal: 0,
      grandTotal: 124679,
      currency: 'INR',
      status: 'delivered',
      paymentStatus: 'paid',
      gatewayOrderId: 'order_rzp_seed_8841',
      gatewayPaymentId: 'pay_rzp_seed_8841',
      gatewaySignature: 'verified_hmac_seed_8841',
      timeline: [
        {
          status: 'confirmed',
          title: 'Acquisition Confirmed',
          description: 'Order verified and assigned to Geneva-Mumbai Atelier Vault.',
          timestamp: new Date(Date.now() - 7 * 86400000),
        },
        {
          status: 'atelier_inspection',
          title: 'Acoustic & Metallurgical Calibration Passed',
          description: 'Individual frequency response certificate signed by Chief Horologist.',
          timestamp: new Date(Date.now() - 6 * 86400000),
        },
        {
          status: 'shipped',
          title: 'Dispatched via Armored White-Glove Courier',
          description: 'In transit in serialized climate-sealed flight case.',
          timestamp: new Date(Date.now() - 5 * 86400000),
        },
        {
          status: 'delivered',
          title: 'Delivered & Signed at Malabar Hill Residence',
          description: 'Handed over to Elena Vance with 5-Year Collector Passport.',
          timestamp: new Date(Date.now() - 4 * 86400000),
        },
      ],
      notes: 'Leave with residence butler if in studio meeting.',
    },
    {
      orderNumber: 'AUR-2026-9104',
      idempotencyKey: 'seed-order-9104',
      userId: customerUser._id,
      customerEmail: customerUser.email,
      customerName: customerUser.name,
      customerPhone: customerUser.phone || '+91 98201 77890',
      isGuest: false,
      items: [
        {
          productId: String(createdProducts[4]._id),
          productSlug: 'clavier-no-4-mechanical-instrument',
          name: 'Clavier No. 4 Mechanical Instrument',
          heroImage: '/images/products/key-atelier-board.jpg',
          sku: 'AUR-CLV-05-OBB',
          finishId: 'obsidian-solid-brass',
          finishName: 'Obsidian & Solid Brass',
          specId: 'tactile-silent',
          specLabel: 'Aurelia Tactile Silent Switches (55g)',
          quantity: 1,
          unitPrice: 48500,
          lineTotal: 48500,
        },
      ],
      shippingAddress: customerUser.addresses[0],
      billingAddress: customerUser.addresses[0],
      shippingMethod: 'express',
      paymentMethod: 'stripe',
      paymentGateway: 'stripe',
      subtotal: 48500,
      discountTotal: 0,
      taxTotal: 8730,
      shippingTotal: 1490,
      grandTotal: 58720,
      currency: 'INR',
      status: 'shipped',
      paymentStatus: 'paid',
      gatewayOrderId: 'pi_stripe_seed_9104',
      gatewayPaymentId: 'ch_stripe_seed_9104',
      gatewaySignature: 'verified_hmac_seed_9104',
      timeline: [
        {
          status: 'confirmed',
          title: 'Acquisition Confirmed',
          description: 'Payment settled via Stripe Private Client Gateway.',
          timestamp: new Date(Date.now() - 2 * 86400000),
        },
        {
          status: 'atelier_inspection',
          title: 'Switch Lubrication & Acoustic QC Completed',
          description: 'Krytox 205g0 stabilizer balance verified.',
          timestamp: new Date(Date.now() - 1 * 86400000),
        },
        {
          status: 'shipped',
          title: 'In Transit — Priority Air Courier',
          description: 'Arriving tomorrow by 14:00 IST.',
          timestamp: new Date(Date.now() - 12 * 3600000),
        },
      ],
    },
  ]);

  // 9. Seed Initial Security & Operational Audit Logs
  await AuditLog.insertMany([
    {
      actorId: String(adminUser._id),
      actorEmail: adminUser.email,
      actorRole: 'admin',
      action: 'CATALOG_INITIALIZED',
      entityType: 'System',
      entityId: 'aurelia-v2026',
      ipAddress: '127.0.0.1',
      metadata: { productsSeeded: 8, couponsSeeded: 3 },
      severity: 'info',
    },
    {
      actorId: String(customerUser._id),
      actorEmail: customerUser.email,
      actorRole: 'customer',
      action: 'PAYMENT_VERIFIED_HMAC',
      entityType: 'Order',
      entityId: 'AUR-2026-8841',
      ipAddress: '103.21.124.88',
      metadata: { gateway: 'razorpay', amountInr: 124679 },
      severity: 'info',
    },
  ]);

  console.log('[AURELIA SEED] Seeded 8 flagship luxury products, 5 categories, 3 collections, 3 coupons, and sample orders.');
}

// Allow running standalone via `npm run seed`
if (process.argv.includes('--standalone')) {
  connectDatabase()
    .then(() => seedDatabase(true))
    .then(() => disconnectDatabase())
    .then(() => {
      console.log('[AURELIA SEED] Standalone seed complete.');
      process.exit(0);
    })
    .catch((err) => {
      console.error('[AURELIA SEED] Failed:', err);
      process.exit(1);
    });
}
