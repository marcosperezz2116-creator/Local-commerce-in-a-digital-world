/* ==========================================================================
   Barrio — Hyper-Local Discovery Data Layer
   Aligned with "Local Commerce in a Digital World" dossier (pp. 34–45)
   ========================================================================== */
window.BarrioApp = window.BarrioApp || {};

window.BarrioApp.DATA = {
  userArchetype: {
    name: 'Lucas',
    age: 22,
    role: 'University student & young professional',
    city: 'Madrid',
    bio: 'Uses TikTok, Instagram & Maps daily. Wants transparent prices, real vibe checks, and walkable indie spots near Moncloa & home.',
    defaultMoods: ['Cosy Study Spot', 'Vinyl & Indie', 'Under €15', 'Minimalist']
  },

  zones: [
    {
      id: 'moncloa',
      label: 'Moncloa · Uni Campus',
      shortLabel: 'Moncloa',
      subtitle: 'Primary campus hub · 4 indie spots nearby',
      metros: [
        { name: 'M Moncloa', x: 24, y: 26 },
        { name: 'M Argüelles', x: 74, y: 74 },
        { name: 'M Islas Filipinas', x: 76, y: 20 }
      ],
      parks: [
        { name: 'Parque del Oeste', x: 8, y: 44, w: 18, h: 36 }
      ],
      chains: [
        { name: 'Starbucks', x: 32, y: 31 },
        { name: 'Carrefour Express', x: 64, y: 65 },
        { name: 'McDonald\'s', x: 21, y: 18 },
        { name: 'El Corte Inglés', x: 79, y: 66 }
      ]
    },
    {
      id: 'malasana',
      label: 'Malasaña · Indie Quarter',
      shortLabel: 'Malasaña',
      subtitle: 'Backstreet boutiques & vinyl · 2 indie spots',
      metros: [
        { name: 'M Tribunal', x: 76, y: 24 },
        { name: 'M San Bernardo', x: 22, y: 28 },
        { name: 'M Noviciado', x: 28, y: 76 }
      ],
      parks: [
        { name: 'Plaza del Dos de Mayo', x: 44, y: 44, w: 18, h: 14 }
      ],
      chains: [
        { name: 'Zara', x: 70, y: 78 },
        { name: 'Pull&Bear', x: 82, y: 72 },
        { name: '100 Montaditos', x: 36, y: 22 }
      ]
    },
    {
      id: 'majadahonda',
      label: 'Majadahonda · Home',
      shortLabel: 'Majadahonda',
      subtitle: 'Neighbourhood essentials & sports · 2 indie spots',
      metros: [
        { name: 'Cercanías', x: 18, y: 78 },
        { name: 'Gran Vía', x: 52, y: 30 }
      ],
      parks: [
        { name: 'Parque Colón', x: 22, y: 22, w: 22, h: 20 }
      ],
      chains: [
        { name: 'Mercadona', x: 76, y: 26 },
        { name: 'Decathlon City', x: 78, y: 74 }
      ]
    },
    {
      id: 'all',
      label: 'All Madrid Spots',
      shortLabel: 'All Spots',
      subtitle: '8 verified independent shops across campus & home',
      metros: [
        { name: 'M Moncloa', x: 18, y: 24 },
        { name: 'M Tribunal', x: 74, y: 28 },
        { name: 'M Argüelles', x: 34, y: 72 },
        { name: 'Cercanías', x: 14, y: 82 }
      ],
      parks: [
        { name: 'Parque del Oeste', x: 6, y: 42, w: 14, h: 28 },
        { name: 'Pl. Dos de Mayo', x: 58, y: 36, w: 14, h: 12 }
      ],
      chains: [
        { name: 'Starbucks', x: 24, y: 30 },
        { name: 'Zara', x: 79, y: 66 },
        { name: 'Carrefour Express', x: 45, y: 78 },
        { name: 'El Corte Inglés', x: 82, y: 22 }
      ]
    }
  ],

  moodFilters: [
    { id: 'all', label: 'All Vibes', icon: 'sparkles' },
    { id: 'under15', label: 'Under €15', icon: 'tag' },
    { id: 'student', label: 'Student Perk', icon: 'graduation' },
    { id: 'quiet', label: 'Quiet Now', icon: 'leaf' },
    { id: 'Cosy Study Spot', label: 'Cosy Study Spot', icon: 'coffee' },
    { id: 'Y2K & Thrift', label: 'Y2K & Thrift', icon: 'shirt' },
    { id: 'Vinyl & Indie', label: 'Vinyl & Indie', icon: 'disc' },
    { id: 'Handmade Craft', label: 'Handmade Craft', icon: 'palette' },
    { id: 'accessible', label: 'Stroller / Step-Free', icon: 'heart' }
  ],

  shops: [
    {
      id: 'bruma-coffee',
      name: 'Bruma Coffee Lab',
      category: 'Coffee',
      zone: 'moncloa',
      mapX: 38,
      mapY: 36,
      allMapX: 29,
      allMapY: 28,
      pinColor: '#E05A3A',
      image: 'assets/shops/bruma-coffee.jpg',
      priceBracket: '€',
      avgSpend: '€2.80 – €7',
      under15: true,
      studentDiscount: '15% off drinks with Uni ID',
      openStatus: 'open',
      hoursToday: '08:00 – 20:30',
      weeklyHours: 'Mon–Fri 08:00–20:30 · Sat–Sun 09:30–20:00',
      crowd: 'quiet',
      crowdNote: 'Quiet · 5 study seats free',
      walkTime: '3 min walk',
      landmark: 'Near Metro Moncloa',
      address: 'C/ de Fernando el Católico, 14',
      accessibility: ['Step-free', 'Free Wi-Fi', 'Stroller OK', 'Dog-friendly'],
      moodTags: ['Cosy Study Spot', 'Minimalist', 'Student Friendly'],
      firstVisitPerk: 'Free indie sticker + €1 off first oat latte',
      savedByFriends: ['nuria', 'paula'],
      owner: {
        name: 'Elena & Mateo',
        since: 'Since 2021',
        bio: 'We roast small-batch beans in Vallecas and keep our Moncloa bar calm for students who want fair prices without corporate noise.',
        audioQuote: '“Hey! We just pulled a fresh washed Ethiopian batch this morning—quiet tables by the window are open if you need to study.”',
        audioDuration: '0:14'
      },
      reel: {
        duration: 15,
        expiresInHours: 38,
        updateBadge: 'Fresh batch + 5 study seats open',
        likes: 184,
        captions: [
          { t: 0, text: 'Morning light hitting the Moncloa pour-over bar.' },
          { t: 3, text: 'Iced matcha oat latte: €3.50 (or €2.95 with Uni ID).' },
          { t: 6, text: 'Quiet acoustic playlist & fast Wi-Fi for study sessions.' },
          { t: 9, text: 'Zero surprises: every pastry & drink price is on the board.' },
          { t: 12, text: '3 mins from Metro Moncloa — come grab a stamp!' }
        ]
      },
      featuredProducts: [
        { name: 'Iced Matcha Oat Latte', price: '€3.50', note: '€2.95 w/ Uni ID', verified: true },
        { name: 'Batch Filter Coffee', price: '€2.40', note: 'Free refill before 12h', verified: true },
        { name: 'Pistachio Toast & Espresso', price: '€4.90', note: 'Morning combo', verified: false },
        { name: '250g Whole Bean House Bag', price: '€11.50', note: 'Roasted locally', verified: true }
      ],
      events: [
        { id: 'ev-bruma', title: 'Late-Afternoon Lo-Fi Study & Cupping', when: 'Thu · 18:30', price: 'Free entry' }
      ],
      vibeReviews: [
        { author: 'Nuria M.', tag: 'Great study light', text: 'Way calmer than chains and you actually know what everything costs before walking in.' },
        { author: 'Álvaro R.', tag: 'Fast morning stop', text: 'Stopped on my morning run—super friendly owners and solid €2.40 filter.' }
      ]
    },
    {
      id: 'libreria-nube',
      name: 'Librería Nube',
      category: 'Books',
      zone: 'moncloa',
      mapX: 60,
      mapY: 42,
      allMapX: 43,
      allMapY: 44,
      pinColor: '#8B5E83',
      image: 'assets/shops/libreria-nube.jpg',
      priceBracket: '€€',
      avgSpend: '€8 – €20',
      under15: true,
      studentDiscount: '10% off indie zines & novels',
      openStatus: 'open',
      hoursToday: '10:30 – 20:30',
      weeklyHours: 'Mon–Sat 10:30–20:30 · Sun 11:30–15:00',
      crowd: 'quiet',
      crowdNote: 'Quiet · Peaceful browsing',
      walkTime: '5 min walk',
      landmark: 'Near Metro Argüelles',
      address: 'C/ de Gaztambide, 29',
      accessibility: ['Step-free', 'Stroller OK', 'Dog-friendly'],
      moodTags: ['Dark Academia', 'Cosy Study Spot', 'Creative Gifts'],
      firstVisitPerk: 'Free hand-printed bookmark with 1st visit scan',
      savedByFriends: ['paula', 'susana'],
      owner: {
        name: 'Carmen',
        since: 'Since 2018',
        bio: 'Independent bookshop focused on graphic novels, design essays, and local Spanish zines—each book carries a handwritten note from our team.',
        audioQuote: '“If you are hunting for an original gift under €15, check our front table of illustrated zines and risograph prints.”',
        audioDuration: '0:15'
      },
      reel: {
        duration: 15,
        expiresInHours: 29,
        updateBadge: 'New indie zine shelf stocked',
        likes: 156,
        captions: [
          { t: 0, text: 'Step off Gaztambide into warm pendant light.' },
          { t: 3, text: 'Handwritten staff notes on every single table pick.' },
          { t: 6, text: 'Madrid indie zines from €6 & graphic novels €14–€19.' },
          { t: 9, text: 'Gift wrapping is free & handmade with stamped kraft paper.' },
          { t: 12, text: 'Thursday evening book club open to all students!' }
        ]
      },
      featuredProducts: [
        { name: 'Local Madrid Risograph Zine', price: '€6.50', note: 'Limited 50 copies', verified: true },
        { name: 'Curated Paperback Fiction', price: '€13.90', note: '10% off w/ Uni ID', verified: true },
        { name: 'Heavy Cotton Book Tote', price: '€12.00', note: 'Screen-printed in-house', verified: false },
        { name: 'Illustrated Architecture Guide', price: '€19.50', note: 'Gift wrap included', verified: true }
      ],
      events: [
        { id: 'ev-nube', title: 'After-Hours Indie Book & Tea Club', when: 'Fri · 20:45', price: 'Free · 12 spots' }
      ],
      vibeReviews: [
        { author: 'Paula E.', tag: 'Zero pressure', text: 'Love the handwritten recommendation cards—found a €12 gift I would never find on Amazon.' },
        { author: 'Susana C.', tag: 'Authentic stories', text: 'Carmen knows every illustrator she stocks. Super welcoming atmosphere.' }
      ]
    },
    {
      id: 'la-miga-bakery',
      name: 'La Miga Obradora',
      category: 'Bakery',
      zone: 'moncloa',
      mapX: 46,
      mapY: 66,
      allMapX: 36,
      allMapY: 61,
      pinColor: '#D97B29',
      image: 'assets/shops/la-miga-bakery.jpg',
      priceBracket: '€',
      avgSpend: '€2.20 – €6.50',
      under15: true,
      studentDiscount: 'Free espresso with bun before 11:00',
      openStatus: 'open',
      hoursToday: '08:00 – 19:30',
      weeklyHours: 'Tue–Sun 08:00–19:30 · Mon Closed',
      crowd: 'lively',
      crowdNote: 'Lively · Fresh trays every 45m',
      walkTime: '4 min walk',
      landmark: 'Near Metro Argüelles',
      address: 'C/ de Meléndez Valdés, 41',
      accessibility: ['Step-free', 'Stroller OK'],
      moodTags: ['Under €10', 'Warm & Artisanal', 'Morning Ritual'],
      firstVisitPerk: 'Complimentary mini sourdough brioche on scan',
      savedByFriends: ['paula', 'alvaro'],
      owner: {
        name: 'Tomás',
        since: 'Since 2020',
        bio: 'Stone-milled ecological flour, 24-hour fermentation, and clear chalkboard pricing so neighbours know exactly what is fresh out of the oven.',
        audioQuote: '“Cardamom knots just came out five minutes ago! Still warm, €2.80 each—and zero leftovers go to waste after 6pm.”',
        audioDuration: '0:12'
      },
      reel: {
        duration: 15,
        expiresInHours: 14,
        updateBadge: 'Hot cardamom buns out now',
        likes: 219,
        captions: [
          { t: 0, text: 'Fresh out of the deck oven at 10:15 in Moncloa.' },
          { t: 3, text: 'Swirling Swedish cardamom knots — €2.80.' },
          { t: 6, text: 'Country sourdough boule (800g) — €4.60.' },
          { t: 9, text: 'Happy-hour surplus loaves 30% off after 18:30.' },
          { t: 12, text: 'Drop by for your 3-Stop Passport stamp!' }
        ]
      },
      featuredProducts: [
        { name: 'Cardamom & Brown Butter Knot', price: '€2.80', note: 'Baked hourly', verified: true },
        { name: 'Crusty Country Sourdough (800g)', price: '€4.60', note: 'Stone-milled flour', verified: true },
        { name: 'Pistachio Croissant', price: '€3.40', note: 'Weekend favourite', verified: true },
        { name: 'Surplus Evening Bag (3 pastries)', price: '€5.00', note: 'After 18:30 only', verified: false }
      ],
      events: [
        { id: 'ev-miga', title: 'Sunday Morning Sourdough Starter Swap', when: 'Sun · 11:00', price: 'Free w/ jar' }
      ],
      vibeReviews: [
        { author: 'Alicia F.', tag: 'Stroller friendly', text: 'Wide doorway for our pushchair and clear prices right on the glass.' },
        { author: 'Begoña V.', tag: 'Real ingredients', text: 'Friendly neighbourhood team and €2.80 buns that beat any supermarket.' }
      ]
    },
    {
      id: 'papeleria-trazo',
      name: 'Papelería Trazo',
      category: 'Stationery',
      zone: 'moncloa',
      mapX: 66,
      mapY: 26,
      allMapX: 48,
      allMapY: 22,
      pinColor: '#3E8E7E',
      image: 'assets/shops/papeleria-trazo.jpg',
      priceBracket: '€',
      avgSpend: '€4 – €14',
      under15: true,
      studentDiscount: '15% off notebooks & pens',
      openStatus: 'open',
      hoursToday: '10:00 – 20:00',
      weeklyHours: 'Mon–Sat 10:00–20:00',
      crowd: 'quiet',
      crowdNote: 'Quiet · Pen testing bar open',
      walkTime: '6 min walk',
      landmark: 'Near Metro Islas Filipinas',
      address: 'C/ de Andrés Mellado, 18',
      accessibility: ['Step-free', 'Free Wi-Fi'],
      moodTags: ['Handmade Craft', 'Minimalist', 'Creative Gifts'],
      firstVisitPerk: 'Free Japanese washi tape sample roll',
      savedByFriends: ['susana', 'nuria'],
      owner: {
        name: 'Clara',
        since: 'Since 2016',
        bio: 'A tactile corner for architecture students, sketchers, and gift hunters—stocked with Japanese inks, embroidery threads, and stitched journals.',
        audioQuote: '“You can test every single fountain pen nib at our wooden counter before buying—no sealed plastic blisters here.”',
        audioDuration: '0:13'
      },
      reel: {
        duration: 15,
        expiresInHours: 41,
        updateBadge: 'Spring pastel ink & thread drop',
        likes: 129,
        captions: [
          { t: 0, text: 'Welcome to the quietest creative corner near campus.' },
          { t: 3, text: 'Linen-bound A5 sketchbooks — €9.50 (€8.05 w/ Uni ID).' },
          { t: 6, text: 'Test 40+ fountain pens & brush markers at the bar.' },
          { t: 9, text: 'Embroidery thread bundles & local postcard packs from €4.' },
          { t: 12, text: 'Part of the Original Gifts Without Amazon route!' }
        ]
      },
      featuredProducts: [
        { name: 'Linen-Bound A5 Sketchbook', price: '€9.50', note: '15% student discount', verified: true },
        { name: '3-Pack Madrid Postcards', price: '€4.20', note: 'Local illustrators', verified: true },
        { name: 'Fine-Nib Fountain Pen', price: '€13.80', note: 'Includes 2 ink cartridges', verified: false },
        { name: 'Natural Cotton Thread Trio', price: '€5.40', note: 'Craft starter', verified: true }
      ],
      events: [
        { id: 'ev-trazo', title: 'Urban Sketching Walk & Pen Trial', when: 'Sat · 11:30', price: '€5 incl. paper' }
      ],
      vibeReviews: [
        { author: 'Susana C.', tag: 'Hobby heaven', text: 'Discovered threads and paper stocks I never knew existed five streets from home.' },
        { author: 'Nuria M.', tag: 'Zero plastic', text: 'So refreshing to try pens in person and see exact €4–€14 prices upfront.' }
      ]
    },
    {
      id: 'hilo-sur-vintage',
      name: 'Hilo Sur Vintage',
      category: 'Vintage',
      zone: 'malasana',
      mapX: 34,
      mapY: 38,
      allMapX: 62,
      allMapY: 32,
      pinColor: '#E05A3A',
      image: 'assets/shops/hilo-sur-vintage.jpg',
      priceBracket: '€€',
      avgSpend: '€14 – €32',
      under15: false,
      studentDiscount: '10% off Thursdays & Fridays',
      openStatus: 'open',
      hoursToday: '11:30 – 21:00',
      weeklyHours: 'Mon–Sun 11:30–21:00',
      crowd: 'lively',
      crowdNote: 'Lively · New 20-piece rack just out',
      walkTime: '11 min walk',
      landmark: 'Near Pl. Dos de Mayo',
      address: 'C/ de Velarde, 11',
      accessibility: ['Dog-friendly', 'Step-free'],
      moodTags: ['Y2K & Thrift', 'Curated Denim', 'Music & Vibe'],
      firstVisitPerk: 'Free vintage band pin + 10% student code',
      savedByFriends: ['jorge', 'nuria'],
      owner: {
        name: 'Iñaki & Sol',
        since: 'Since 2022',
        bio: 'Hand-picked 90s workwear, Y2K sportswear, and upcycled denim—steam-cleaned, mended in-house, and priced fairly for students.',
        audioQuote: '“Just tagged twenty fresh Levi’s & Carhartt jackets between €22 and €34—zero mystery pricing, every tag is right on the sleeve.”',
        audioDuration: '0:15'
      },
      reel: {
        duration: 15,
        expiresInHours: 19,
        updateBadge: 'Restocked 20 denim & Y2K pieces',
        likes: 274,
        captions: [
          { t: 0, text: 'Fresh afternoon rack drop on Calle Velarde.' },
          { t: 3, text: 'Washed 90s corduroy overshirts — €22.' },
          { t: 6, text: 'Y2K graphic tees & track tops — €14 to €18.' },
          { t: 9, text: 'Every garment has a kraft price tag visible before entering.' },
          { t: 12, text: '10% student discount Thu–Fri with your Barrio pass!' }
        ]
      },
      featuredProducts: [
        { name: 'Y2K Graphic Ringer Tee', price: '€14.00', note: 'Size S–L rack', verified: true },
        { name: '90s Corduroy Overshirt', price: '€22.00', note: '10% off w/ Uni ID', verified: true },
        { name: 'Upcycled Denim Work Jacket', price: '€32.00', note: 'Mended in-store', verified: true },
        { name: 'Deadstock Nylon Crossbody', price: '€16.00', note: 'Only 3 left', verified: false }
      ],
      events: [
        { id: 'ev-hilo', title: 'Saturday Vinyl Set & Denim Patch Bar', when: 'Sat · 18:00', price: 'Free entry' }
      ],
      vibeReviews: [
        { author: 'David E.', tag: 'Fair thrift prices', text: 'Finally a vintage store where tees are €14 and not €45—love checking stock on the 15s reel first.' },
        { author: 'Jorge M.', tag: 'Great music', text: 'Always playing underground house while you browse. Easy Saturday plan with friends.' }
      ]
    },
    {
      id: 'aguja-surco-vinyl',
      name: 'Aguja & Surco Records',
      category: 'Vinyl',
      zone: 'malasana',
      mapX: 64,
      mapY: 56,
      allMapX: 74,
      allMapY: 50,
      pinColor: '#8B5E83',
      image: 'assets/shops/aguja-surco-vinyl.jpg',
      priceBracket: '€€',
      avgSpend: '€12 – €28',
      under15: true,
      studentDiscount: 'Free turntable listening + €2 off 2nd LP',
      openStatus: 'open',
      hoursToday: '12:00 – 21:30',
      weeklyHours: 'Tue–Sun 12:00–21:30',
      crowd: 'lively',
      crowdNote: 'Lively · Listening booths free',
      walkTime: '13 min walk',
      landmark: 'Near Metro Tribunal',
      address: 'C/ de San Vicente Ferrer, 34',
      accessibility: ['Dog-friendly', 'Listening Booth'],
      moodTags: ['Vinyl & Indie', 'Live DJ Sets', 'Late Hours'],
      firstVisitPerk: 'Free 7-inch local indie single sticker pack',
      savedByFriends: ['jorge', 'david'],
      owner: {
        name: 'Nico',
        since: 'Since 2019',
        bio: 'Independent record crate-digging spot carrying Madrid electronic, indie rock, and second-hand soul LPs—plus two open Technics listening decks.',
        audioQuote: '“New crate of €8 second-hand funk & hip-hop LPs just landed—come put on headphones and test anything you like.”',
        audioDuration: '0:14'
      },
      reel: {
        duration: 15,
        expiresInHours: 31,
        updateBadge: '€8 second-hand crate + Fri DJ set',
        likes: 198,
        captions: [
          { t: 0, text: 'Afternoon crate-digging vibes near Tribunal.' },
          { t: 3, text: 'Bargain second-hand funk & jazz LPs from €8.' },
          { t: 6, text: 'New Madrid electronic 12" pressings — €16.' },
          { t: 9, text: 'Two open turntables—listen before you buy.' },
          { t: 12, text: 'Acoustic + DJ showcase every Friday at 19:30!' }
        ]
      },
      featuredProducts: [
        { name: 'Second-Hand Soul & Jazz Crate LP', price: '€8.00', note: 'Graded VG+ in store', verified: true },
        { name: 'Madrid Indie 12" Pressing', price: '€16.00', note: 'Includes download code', verified: true },
        { name: 'Antistatic Cork Slipmat', price: '€14.50', note: 'Custom shop design', verified: false },
        { name: 'Curated Cassette Mixtape', price: '€9.00', note: 'Local DJ series', verified: true }
      ],
      events: [
        { id: 'ev-aguja', title: 'Friday In-Store Urban & House DJ Session', when: 'Fri · 19:30', price: 'Free entry' }
      ],
      vibeReviews: [
        { author: 'Jorge M.', tag: 'DJ community', text: 'Not snobby at all—Nico recommends records based on what you already listen to.' },
        { author: 'Marcos P.', tag: 'Listening stations', text: 'Great spot to bring friends before dinner on Fridays.' }
      ]
    },
    {
      id: 'barro-vivo-ceramics',
      name: 'Taller Barro Vivo',
      category: 'Craft',
      zone: 'majadahonda',
      mapX: 44,
      mapY: 50,
      allMapX: 16,
      allMapY: 66,
      pinColor: '#B85C38',
      image: 'assets/shops/barro-vivo-ceramics.jpg',
      priceBracket: '€€',
      avgSpend: '€14 – €36',
      under15: true,
      studentDiscount: '15% off pottery workshops',
      openStatus: 'open',
      hoursToday: '10:30 – 20:00',
      weeklyHours: 'Tue–Sat 10:30–20:00',
      crowd: 'quiet',
      crowdNote: 'Quiet · Kiln unloading today',
      walkTime: '18 min transit',
      landmark: 'Near Parque Colón',
      address: 'C/ de Santa Ana, 9 (Majadahonda)',
      accessibility: ['Step-free', 'Stroller OK', 'Dog-friendly'],
      moodTags: ['Handmade Craft', 'Minimalist', 'Creative Gifts'],
      firstVisitPerk: 'Free ceramic ring dish on workshop or €15+ visit',
      savedByFriends: ['susana', 'nuria'],
      owner: {
        name: 'Lucía',
        since: 'Since 2021',
        bio: 'Working ceramic studio and storefront where every mug, matcha bowl, and vase is wheel-thrown in small batches with local stoneware clay.',
        audioQuote: '“Just opened the kiln this morning! Speckled espresso cups are €14 each and we have 4 spots left for Thursday’s mug workshop.”',
        audioDuration: '0:15'
      },
      reel: {
        duration: 15,
        expiresInHours: 44,
        updateBadge: 'Fresh kiln opening · €14 mugs',
        likes: 205,
        captions: [
          { t: 0, text: 'Kiln unloading day at Taller Barro Vivo.' },
          { t: 3, text: 'Hand-thrown speckled espresso cups — €14.' },
          { t: 6, text: 'Matcha bowls & pour-over drippers — €24 to €28.' },
          { t: 9, text: 'Unique gifts you will never find in a shopping centre.' },
          { t: 12, text: 'Join Thursday evening hand-building workshop (15% off students).' }
        ]
      },
      featuredProducts: [
        { name: 'Speckled Stoneware Espresso Cup', price: '€14.00', note: 'Dishwasher safe', verified: true },
        { name: 'Handmade Matcha Chawan Bowl', price: '€24.00', note: 'One-of-a-kind glaze', verified: true },
        { name: 'Mini Bud Vase', price: '€16.00', note: 'Gift box included', verified: true },
        { name: 'Beginners Mug Workshop Pass', price: '€22.00', note: '€18.70 w/ Uni ID', verified: false }
      ],
      events: [
        { id: 'ev-barro', title: 'Throw & Sip Evening Mug Workshop', when: 'Thu · 19:00', price: '€18.70 students' }
      ],
      vibeReviews: [
        { author: 'Susana C.', tag: 'Meet the maker', text: 'Seeing Lucía throw on the wheel makes buying a €14 mug feel genuinely special.' },
        { author: 'Alicia F.', tag: 'Easy access', text: 'Bright, spacious studio and easy to browse with a buggy.' }
      ]
    },
    {
      id: 'roda-run-lab',
      name: 'Roda Run & Fuel',
      category: 'Sports',
      zone: 'majadahonda',
      mapX: 66,
      mapY: 42,
      allMapX: 25,
      allMapY: 82,
      pinColor: '#22A06B',
      image: 'assets/shops/roda-run-lab.jpg',
      priceBracket: '€€',
      avgSpend: '€4 – €38',
      under15: true,
      studentDiscount: 'Free Tuesday 5K club + 10% off nutrition',
      openStatus: 'open',
      hoursToday: '09:30 – 20:30',
      weeklyHours: 'Mon–Sat 09:30–20:30',
      crowd: 'quiet',
      crowdNote: 'Quiet · Free gait check open',
      walkTime: '16 min transit',
      landmark: 'Near Gran Vía Majadahonda',
      address: 'C/ del Doctor Bastos, 6 (Majadahonda)',
      accessibility: ['Step-free', 'Water Refill', 'Bag Drop'],
      moodTags: ['Active & Local', 'Minimalist', 'Community Run'],
      firstVisitPerk: 'Free natural energy bar + free bag drop on runs',
      savedByFriends: ['alvaro', 'david'],
      owner: {
        name: 'Javi',
        since: 'Since 2023',
        bio: 'Runner-owned neighbourhood lab offering honest shoe advice, clean natural fuel bars, and a free social 5K every Tuesday evening.',
        audioQuote: '“Need fresh gels or merino socks without waiting for shipping? Everything is stocked and we meet at 19:30 Tuesday for an easy 5K!”',
        audioDuration: '0:13'
      },
      reel: {
        duration: 15,
        expiresInHours: 25,
        updateBadge: 'Tue 5K run club + hydration restock',
        likes: 118,
        captions: [
          { t: 0, text: 'Runner-owned gear & nutrition in Majadahonda.' },
          { t: 3, text: 'Organic oat & date fuel bars — €2.60.' },
          { t: 6, text: 'Merino anti-blister running socks — €13.50.' },
          { t: 9, text: 'Honest personal advice — no pushy sales.' },
          { t: 12, text: 'Free Tuesday 19:30 community 5K + water refill!' }
        ]
      },
      featuredProducts: [
        { name: 'Organic Date & Espresso Fuel Bar', price: '€2.60', note: '10% off w/ Uni ID', verified: true },
        { name: 'Merino Anti-Blister Run Socks', price: '€13.50', note: 'Spanish wool blend', verified: true },
        { name: 'Soft Running Flask 500ml', price: '€14.90', note: 'BPA-free', verified: true },
        { name: 'Gait Analysis + Shoe Fitting', price: 'Free', note: 'Walk-ins welcome', verified: true }
      ],
      events: [
        { id: 'ev-roda', title: 'Tuesday Easy 5K Neighbourhood Run Club', when: 'Tue · 19:30', price: 'Free · All paces' }
      ],
      vibeReviews: [
        { author: 'Álvaro R.', tag: 'Expert advice', text: 'Saves me ordering blindly online—I know my size and can drop by right after work.' },
        { author: 'David E.', tag: 'Great run club', text: 'Went with two friends from football training, super welcoming pace.' }
      ]
    }
  ],

  friends: [
    {
      id: 'nuria',
      name: 'Nuria',
      handle: '@nuria.mv',
      avatarColor: '#E05A3A',
      initials: 'NM',
      vibe: 'Minimalist & Specialty Coffee',
      preferredMoods: ['Minimalist', 'Cosy Study Spot', 'Handmade Craft'],
      savedShopIds: ['bruma-coffee', 'papeleria-trazo', 'hilo-sur-vintage', 'barro-vivo-ceramics'],
      note: '“Saved Bruma & Trazo for calm Thursday study afternoons.”'
    },
    {
      id: 'jorge',
      name: 'Jorge',
      handle: '@jorge.audio',
      avatarColor: '#8B5E83',
      initials: 'JM',
      vibe: 'Vinyl, Streetwear & Music Events',
      preferredMoods: ['Vinyl & Indie', 'Y2K & Thrift', 'Live DJ Sets'],
      savedShopIds: ['aguja-surco-vinyl', 'hilo-sur-vintage', 'bruma-coffee'],
      note: '“Aguja & Surco + Hilo Sur is our go-to Saturday vinyl & thrift loop.”'
    },
    {
      id: 'susana',
      name: 'Susana',
      handle: '@susana.crafts',
      avatarColor: '#3E8E7E',
      initials: 'SC',
      vibe: 'Handmade Craft & Stationery',
      preferredMoods: ['Handmade Craft', 'Creative Gifts', 'Dark Academia'],
      savedShopIds: ['papeleria-trazo', 'barro-vivo-ceramics', 'libreria-nube'],
      note: '“Love meeting the makers behind the counter—every piece has a story.”'
    },
    {
      id: 'paula',
      name: 'Paula',
      handle: '@paula.walks',
      avatarColor: '#D97B29',
      initials: 'PE',
      vibe: 'Bakeries, Books & Walking Routes',
      preferredMoods: ['Cosy Study Spot', 'Under €10', 'Dark Academia'],
      savedShopIds: ['la-miga-bakery', 'libreria-nube', 'bruma-coffee'],
      note: '“Sunday morning loop: cardamom knot at La Miga then browsing Nube!”'
    },
    {
      id: 'alvaro',
      name: 'Álvaro',
      handle: '@alvaro.runs',
      avatarColor: '#22A06B',
      initials: 'AR',
      vibe: 'Running, Coffee & Quality Fuel',
      preferredMoods: ['Active & Local', 'Minimalist', 'Morning Ritual'],
      savedShopIds: ['roda-run-lab', 'bruma-coffee', 'la-miga-bakery'],
      note: '“Quick reliable hours & local fuel without driving to a mall.”'
    }
  ],

  curatedRoutes: [
    {
      id: 'route-moncloa-15',
      title: '3 Hidden Gems Under €15 Near Moncloa',
      badge: 'Campus Favourite',
      zone: 'moncloa',
      duration: '22 min walk',
      budget: '€10 – €14 total',
      description: 'Ditch crowded campus chains: grab a student-priced oat matcha, browse €6 indie zines, and pick up warm sourdough knots.',
      stops: ['bruma-coffee', 'libreria-nube', 'la-miga-bakery']
    },
    {
      id: 'route-no-amazon',
      title: 'Original Gifts Without Using Amazon',
      badge: 'Maker Trail',
      zone: 'all',
      duration: '30 min loop',
      budget: '€12 – €25 gifts',
      description: 'Thoughtful handmade presents with zero shipping delays: speckled stoneware cups, Japanese pens, and local risograph prints.',
      stops: ['papeleria-trazo', 'libreria-nube', 'barro-vivo-ceramics']
    },
    {
      id: 'route-thrift-vinyl',
      title: 'Saturday Indie Thrift & Vinyl Crawl',
      badge: 'Weekend Social',
      zone: 'all',
      duration: '28 min walk',
      budget: '€8 – €30',
      description: 'Explore Malasaña & Moncloa with friends: crate-digging with open turntables, €14 Y2K tees, and a coffee pitstop.',
      stops: ['hilo-sur-vintage', 'aguja-surco-vinyl', 'bruma-coffee']
    }
  ],

  passportRewards: [
    {
      id: 'rw-coffee',
      title: 'Free Specialty Coffee or Matcha',
      venue: 'Redeem at Bruma Coffee Lab',
      code: 'BARRIO-BRUMA-01'
    },
    {
      id: 'rw-bun',
      title: 'Free Cardamom Bun + Mini Brioche',
      venue: 'Redeem at La Miga Obradora',
      code: 'BARRIO-MIGA-02'
    },
    {
      id: 'rw-tote',
      title: 'Limited-Edition Barrio Screen-Printed Tote',
      venue: 'Pick up at Librería Nube or Papelería Trazo',
      code: 'BARRIO-TOTE-03'
    }
  ]
};
