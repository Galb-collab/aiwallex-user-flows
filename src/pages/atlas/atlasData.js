// Mock data for the Atlas prototype. Pricing, credit costs and copy come from
// ATLAS_FLOW_MAPPING.md; product names, pages and people are made up.

export const CREDIT_COSTS = { 'Full store': 3, 'Product page': 2, 'Pre-sell page': 1, Bundle: 0, 'Cart upsell': 0 }

export const PRODUCT_IDEAS = {
  'Best sellers': [
    { name: 'Posture Corrector Belt', emoji: '🧍', sold: '10k+ sold' },
    { name: 'Handheld Milk Frother', emoji: '☕', sold: '' },
    { name: 'Pet Hair Remover Glove', emoji: '🐾', sold: '10k+ sold' },
    { name: 'Silicone Facial Scraper', emoji: '🧴', sold: '10k+ sold' },
    { name: 'EMS Neck Massager', emoji: '💆', sold: '10k+ sold' },
    { name: 'Vegetable Chopper', emoji: '🥕', sold: '2k+ sold' },
  ],
  Beauty: [
    { name: 'Ice Roller', emoji: '🧊', sold: '10k+ sold' },
    { name: 'LED Face Mask', emoji: '😷', sold: '2k+ sold' },
    { name: 'Heatless Curl Rod', emoji: '💇', sold: '10k+ sold' },
  ],
  Pets: [
    { name: 'Self-cleaning Slicker Brush', emoji: '🐕', sold: '10k+ sold' },
    { name: 'Lick Mat', emoji: '🐶', sold: '2k+ sold' },
    { name: 'Cat Window Perch', emoji: '🐈', sold: '' },
  ],
  Home: [
    { name: 'Sunset Lamp', emoji: '🌅', sold: '10k+ sold' },
    { name: 'Motion Sensor Light', emoji: '💡', sold: '10k+ sold' },
    { name: 'Vacuum Storage Bags', emoji: '🛍', sold: '' },
  ],
  Fitness: [
    { name: 'Resistance Bands Set', emoji: '🏋', sold: '10k+ sold' },
    { name: 'Smart Jump Rope', emoji: '🪢', sold: '2k+ sold' },
    { name: 'Ab Roller Wheel', emoji: '🛞', sold: '' },
  ],
  Kitchen: [
    { name: 'Oil Sprayer Bottle', emoji: '🫒', sold: '10k+ sold' },
    { name: 'Magnetic Knife Strip', emoji: '🔪', sold: '' },
    { name: 'Herb Scissors', emoji: '✂', sold: '2k+ sold' },
  ],
}

export const DESIGNS = [
  { id: 'aura', name: 'Aura', popular: true, colors: ['#f4ede4', '#c8a27a', '#2b2118'] },
  { id: 'clinic', name: 'Clinic', colors: ['#eef4f7', '#4f8fb8', '#0f2a3a'] },
  { id: 'bold', name: 'Bold', colors: ['#111111', '#f5d90a', '#ffffff'] },
  { id: 'botanic', name: 'Botanic', colors: ['#eef2ea', '#6b8f5e', '#1f2b1b'] },
]

export const PAGES = [
  { id: 'p1', name: 'Resistance bands store', type: 'Full store', status: 'Live', store: 'flexform.myshopify.com', emoji: '🏋', color: '#e8eef2', updated: '2h ago' },
  { id: 'p2', name: 'Posture corrector product page', type: 'Product page', status: 'Draft', store: 'flexform.myshopify.com', emoji: '🧍', color: '#f2ece4', updated: 'Yesterday' },
  { id: 'p3', name: 'Back pain pre-sell', type: 'Pre-sell page', status: 'Live', store: 'flexform.myshopify.com', emoji: '📰', color: '#eef2ea', updated: '3 days ago' },
  { id: 'p4', name: 'Neck massager product page', type: 'Product page', status: 'Building', store: 'flexform.myshopify.com', emoji: '💆', color: '#ece8f2', updated: 'Just now' },
  { id: 'p5', name: 'Sunset lamp store', type: 'Full store', status: 'Failed', store: 'glowhaus.myshopify.com', emoji: '🌅', color: '#f6e7dc', updated: 'Last week' },
]

export const PROJECTS = [
  {
    id: 'flexform',
    name: 'FlexForm',
    updated: '2 days ago',
    files: ['customer-survey-q3.pdf', 'competitor-reviews.csv'],
    personas: [
      {
        name: 'Desk-bound Dana',
        who: 'Remote worker who sits 9+ hours a day and feels it in her shoulders.',
        age: '28–40',
        pains: 'Stiff neck by 3pm, no time for the gym, tried apps that didn’t stick.',
        angles: [
          { name: '5-minute desk reset', hook: 'Fix your posture without leaving your chair.' },
          { name: 'Gym in a drawer', hook: 'The whole workout fits next to your laptop.' },
        ],
      },
      {
        name: 'Comeback Carl',
        who: 'Former athlete getting back into shape after a long break.',
        age: '35–50',
        pains: 'Worried about injury, wants progress he can measure.',
        angles: [{ name: 'Safe progression', hook: 'Five resistance levels, one bag.' }],
      },
    ],
  },
  { id: 'glowhaus', name: 'Glowhaus', updated: 'Last week', files: [], personas: [] },
]

export const OFFERS = [
  { id: 'b1', name: 'Bands bundle: buy 2, get 1 free', type: 'Bundle', status: 'Live', product: 'Resistance Bands Set', aov: '+18% AOV' },
  { id: 'c1', name: 'Cart: free shipping over $50', type: 'Cart upsell', status: 'Live', product: 'All products', aov: '+11% AOV' },
  { id: 'b2', name: 'Massager duo', type: 'Bundle', status: 'Draft', product: 'EMS Neck Massager', aov: '—' },
]

export const PLANS = {
  tiers: [100, 200, 400, 600, 1000],
  launch: { name: 'Launch', description: 'For beginners building their first store and launching.', monthly: [25, 39, 59, 79, 109] },
  scale: { name: 'Scale', description: 'For advanced users building and testing every month.', monthly: [49, 59, 79, 99, 129] },
  topUps: [{ credits: 100, price: 22 }, { credits: 250, price: 40 }, { credits: 500, price: 69 }],
}

export const STARTERS = [
  'A full store for resistance bands',
  'A product page from an AliExpress link',
  'A pre-sell article for a posture corrector',
  'A buy-2-get-1 bundle',
]
