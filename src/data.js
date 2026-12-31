const V3 = './assets/images/photos-v3/';
const VB = './assets/images/photos-vibrant/';

export const LINKS = {
  instagram: 'https://www.instagram.com/hachitakoyaki_yeg/',
  facebook: 'https://www.facebook.com/talk.about.takoyaki/',
  facebookReviews: 'https://www.facebook.com/talk.about.takoyaki/reviews',
  streetFood: 'https://streetfoodapp.com/edmonton/hachi-takoyaki',
  sms: '+15879901391',
  email: 'talkabouttakoyaki.ltd@gmail.com',
};

export const FILLINGS = [
  { id: 'original', name: 'Original Takoyaki', tag: 'House classic. Seafood.', inside: 'Tender diced octopus and red pickled ginger', img: V3 + 'takoyaki-3.jpg', seafood: true },
  { id: 'chizuyaki', name: 'Chizuyaki', tag: 'Cheesy favorite. No seafood, kid friendly.', inside: 'Molten melted cheese and red pickled ginger', img: VB + 'menu-chizuyaki.jpg', seafood: false },
  { id: 'kaniyaki', name: 'Kaniyaki', tag: 'Sweet crab. Seafood.', inside: 'Tender Japanese crab stick and red pickled ginger', img: VB + 'menu-kaniyaki.jpg', seafood: true },
  { id: 'veggieyaki', name: 'Veggieyaki', tag: 'Vegetarian friendly. No seafood.', inside: 'Savory mushrooms, sweet golden corn and red pickled ginger', img: VB + 'menu-veggieyaki.jpg', seafood: false },
  { id: 'loaded', name: 'Loaded Takoyaki', tag: 'All-in house special. Fan favorite.', inside: 'Octopus, crab stick, melty cheese, mushroom, sweet corn and red pickled ginger', img: V3 + 'craft-all-fillings.jpg', seafood: true },
];

export const MAYOS = [
  { id: 'classic', name: 'Classic Kewpie Sauce', short: 'Classic', color: '#FFF4D2' },
  { id: 'mild', name: 'Mild Sauce', short: 'Mild', color: '#F2A472' },
  { id: 'spicy', name: 'Spicy Sauce', short: 'Spicy', color: '#E64B28' },
  { id: 'garlic', name: 'Garlic Sauce', short: 'Garlic', color: '#E9C265' },
  { id: 'sesame', name: 'Sesame Sauce', short: 'Sesame', color: '#B88652' },
];

export const TOPPINGS = [
  { id: 'bonito', name: 'Bonito Flakes' },
  { id: 'aonori', name: 'Aonori Seaweed' },
  { id: 'cheese', name: '+ Cheese Sauce on top' },
];

export const SIZES = [4, 6, 8, 32];

export const DIPS = [
  ...MAYOS.map((m) => ({ id: m.id, name: m.short, color: m.color })),
  { id: 'cheese', name: 'Cheese Sauce', color: '#F2A324' },
];

export const DRINK_SIZES = ['16 oz', '20 oz'];

// layers run bottom to top and colour the 3D cup
export const DRINKS = [
  { id: 'ube-matcha', name: 'Ube Matcha Cloud', layers: ['#F4EFE6', '#7E9B45', '#8D6BB8'] },
  { id: 'matcha-strawberry', name: 'Matcha Strawberry Cloud', layers: ['#E8788A', '#F7DDDD', '#8CA653'] },
  { id: 'strawberry-ube', name: 'Strawberry Ube Cloud', layers: ['#E8788A', '#F7E4E4', '#8D6BB8'] },
  { id: 'mango', name: 'Mango Refresher', layers: ['#F5A623', '#FFC845', '#FFE184'] },
  { id: 'honeydew', name: 'Honeydew Refresher', layers: ['#9CC86A', '#B5D988', '#D3EBB2'] },
  { id: 'peach', name: 'Peach Refresher', layers: ['#EE9B3C', '#F5B45C', '#FAD28E'] },
];

export const PRESETS = [
  { id: 'chef', name: "Chef's Classic", set: { filling: 'original', mayo: 'classic', toppings: ['bonito', 'aonori'], size: 6 } },
  { id: 'garlic', name: 'Garlic Chizuyaki', set: { filling: 'chizuyaki', mayo: 'garlic', toppings: ['aonori', 'cheese'], size: 6 } },
  { id: 'veggie', name: 'Veggieyaki (No Bonito)', set: { filling: 'veggieyaki', mayo: 'sesame', toppings: ['aonori'], size: 6 } },
  { id: 'spicy', name: 'Spicy Loaded', set: { filling: 'loaded', mayo: 'spicy', toppings: ['bonito', 'aonori'], size: 8 } },
  { id: 'party', name: '32-Pc Party', set: { filling: 'original', mayo: 'classic', toppings: ['bonito', 'aonori'], size: 32 } },
];

export const FILTERS = [
  { id: 'all', name: 'All' },
  { id: 'noseafood', name: 'No Seafood' },
  { id: 'halalgf', name: 'Halal & GF' },
  { id: 'veg', name: 'Vegetarian' },
];

export const DISHES = [
  {
    id: 'takoyaki',
    span: 'lead-tako',
    name: 'Hachi Cast-Iron Takoyaki',
    desc: 'Turned by hand on hot cast iron with red pickled ginger inside every bite. Choose Original Octopus, Chizuyaki, Kaniyaki, Veggieyaki, or Loaded — finished with dark Osaka glaze and your pick of 5 scratch-made sauces.',
    meta: '4, 6, 8 or 32 pcs · Seafood, cheese & vegetarian fillings.',
    img: V3 + 'takoyaki-slate-clean.jpg',
    alt: 'A tower of golden cast-iron takoyaki on black slate',
    diet: ['noseafood', 'veg'],
    buildLink: '#builder',
  },
  {
    id: 'birria-builder',
    span: 'full',
    type: 'birria-builder',
    name: 'Hachi Birria Tacos',
    diet: ['noseafood', 'halalgf'],
  },
  { id: 'ube-matcha', name: 'Ube Matcha Cloud', desc: 'White milk, ceremonial matcha and a purple ube foam.', meta: 'Iced · 16 oz or 20 oz', img: V3 + 'ube-matcha-clean.jpg', alt: 'Layered ube matcha drink', diet: ['noseafood', 'veg'], bag: 'ube-matcha', drink: true },
  { id: 'matcha-strawberry', name: 'Matcha Strawberry Cloud', desc: 'Velvety matcha foam poured over cold strawberry milk.', meta: 'Iced · 16 oz or 20 oz', img: V3 + 'matcha-strawberry-2.jpg', alt: 'Matcha foam being poured over strawberry milk', tight: true, diet: ['noseafood', 'veg'], bag: 'matcha-strawberry', drink: true },
  { id: 'strawberry-ube', name: 'Strawberry Ube Cloud', desc: 'Strawberry milk with ube foam on top. Pink, purple, gone.', meta: 'Iced · 16 oz or 20 oz', img: VB + 'menu-strawberry-ube.jpg', alt: 'Strawberry ube cloud drink', diet: ['noseafood', 'veg'], bag: 'strawberry-ube', drink: true },
  { id: 'mango', name: 'Mango Refresher', desc: 'Bright chilled golden mango with real fruit bits poured over ice.', meta: 'Iced · 16 oz or 20 oz', img: V3 + 'mango-refresher.jpg', alt: 'Chilled golden Mango Refresher over ice on a wooden board', diet: ['noseafood', 'veg'], bag: 'mango', drink: true },
];

export const BAG_ITEMS = {
  birria: { key: 'birria', name: 'Hachi Birria Tacos', detail: 'Halal & gluten-free, corn tortillas, consommé and lime' },
  'ube-matcha': { key: 'ube-matcha', name: 'Ube Matcha Cloud', detail: 'Iced' },
  'matcha-strawberry': { key: 'matcha-strawberry', name: 'Matcha Strawberry Cloud', detail: 'Iced' },
  'strawberry-ube': { key: 'strawberry-ube', name: 'Strawberry Ube Cloud', detail: 'Iced' },
  mango: { key: 'mango', name: 'Mango Refresher', detail: 'Iced' },
  honeydew: { key: 'honeydew', name: 'Honeydew Refresher', detail: 'Iced' },
  peach: { key: 'peach', name: 'Peach Refresher', detail: 'Iced' },
};
export const QUICK_ADDS = [
  { id: 'birria', label: '+ Birria Tacos' },
  { id: 'ube-matcha', label: '+ Ube Matcha (16 oz)' },
  { id: 'mango', label: '+ Mango Refresher (16 oz)' },
];

export const VAULT = [
  { id: 'glaze', name: 'Hachi Glaze', desc: 'Tender teriyaki chicken cooked in house teriyaki sauce over fluffy steamed rice, drizzled with house-made garlic mayo sauce and topped with sesame seeds.', img: V3 + 'glaze-2.jpg', alt: 'Tender teriyaki chicken glazed over steamed rice with garlic mayo and sesame seeds', tight: true },
  { id: 'soba', name: 'Hachi Soba', desc: 'Japanese stir-fry noodles with carrots, cabbage, and bell pepper, topped with Japanese mayo, bonito flakes, and pickled ginger.', img: V3 + 'soba-2.jpg', alt: 'Chopsticks lifting Hachi Soba stir-fry noodles', tight: true },
  { id: 'tiramisu', name: 'House Tiramisu', desc: 'Made in-house with espresso-soaked layers and velvety mascarpone, spooned out last.', img: V3 + 'tiramisu-v3.jpg', alt: 'Handmade House Tiramisu dusted with dark cocoa powder on dark slate' },
  { id: 'rolls', name: 'Hachi Rolls', desc: 'Crispy golden rolls, served steaming with house-made garlic mayo.', img: V3 + 'rolls-2.jpg', alt: 'Chopsticks lifting a crispy Hachi Roll with garlic mayo', tight: true },
  { id: 'mango', name: 'Mango Refresher', desc: 'Chilled golden mango with real fruit bits over ice. 16 oz or 20 oz.', img: V3 + 'mango-refresher.jpg', alt: 'Mango Refresher over ice' },
  { id: 'honeydew', name: 'Honeydew Refresher', desc: 'Chilled green honeydew over ice. 16 oz or 20 oz.', img: VB + 'menu-honeydew.jpg', alt: 'Honeydew Refresher over ice' },
  { id: 'peach', name: 'Peach Refresher', desc: 'Bright golden peach over ice. 16 oz or 20 oz.', img: VB + 'menu-peach.jpg', alt: 'Peach Refresher over ice' },
];

export const STEPS = [
  { title: 'Savory House Batter', text: 'Poured fresh onto oiled cast-iron pans for a crisp, delicate golden crust.', img: V3 + 'craft-1-batter.jpg', alt: 'Pouring batter into a cast-iron takoyaki pan' },
  { title: 'Fillings & Pickled Ginger', text: 'Loaded with octopus, crab, cheese or veggies, plus vibrant red pickled ginger inside every bite.', img: V3 + 'craft-2-ginger.jpg', alt: 'Sprinkling red pickled ginger over sizzling batter' },
  { title: 'Hand-Turned on Cast Iron', text: 'Flipped carefully until perfectly round, piping hot and caramelized all around.', img: V3 + 'craft-3-flip.jpg', alt: 'Lifting golden takoyaki off the griddle' },
  { title: 'Crowned to Order', text: 'Finished with dark takoyaki glaze, your choice of 5 house-made sauces, smoky dancing bonito, aonori or cheese.', img: V3 + 'craft-4-drizzle.jpg', alt: 'Drizzling three lines of house sauce over takoyaki' },
];

// HANDOFF: add real dates to `stops`. Upcoming spots appear on their own and past ones hide.
// { date: '2027-05-14', start: '16:00', end: '20:00', place: 'Venue name', area: 'Edmonton', url: 'https://...' }
export const SCHEDULE = {
  stops: [],
  live: [
    { title: 'Street Food App YEG', text: "See when we're open and where we're parked.", href: LINKS.streetFood },
    { title: '@hachitakoyaki_yeg', text: 'New spots and last-minute changes go up here first.', href: LINKS.instagram },
    { title: 'Bring the truck to you', text: 'Offices, weddings, festivals and backyards.', href: '#catering' },
  ],
};

export const POPUPS = [
  { title: 'Kaleido Family Arts Festival', text: 'Cooking live on 118 Ave.', img: V3 + 'craft-3-flip.jpg', alt: 'Golden takoyaki hand-turned on steaming cast iron' },
  { title: '32-piece office drops', text: 'Party Packs for Downtown YEG and St. Albert.', img: V3 + 'takoyaki-boat-clean.jpg', alt: 'A paper boat of takoyaki, half classic and half spicy sauce' },
  { title: 'Brewery patios, late', text: 'Halal birria pop-ups after dark.', img: V3 + 'birria-2.jpg', alt: 'Quesabirria taco and consommé', tight: true },
];

export const REVIEWS = [
  { quote: 'We ordered 32-piece Party Packs for our office lunch and every single piece vanished in ten minutes.', by: 'Downtown Edmonton Team' },
  { quote: 'The best takoyaki in town — hot, crispy on the outside, creamy inside, and packed with flavor!', by: 'Edmonton Customer, 5.0 ★' },
  { quote: 'The Garlic Chizuyaki + Strawberry Ube Cloud combo is unreal. We hunt down their truck every weekend!', by: 'YEG Street Food Fan' },
];

export const PIKA_FACTS = [
  'Did you know? "Hachi" means 8 in Japanese — it stands for our 8 signature cast-iron wells AND lucky abundance in Osaka street-food culture! Oh, and takoyaki literally translates to "grilled octopus" (tako = octopus, yaki = grilled).',
  'Catering tip from Pika: plan on 5 pieces per guest so everyone gets to try hot takoyaki straight off the pan — for 60 guests, that’s 10 trays of 32!',
  'Why red pickled ginger (beni shoga)? Every single Hachi takoyaki has bright ginger tucked inside to cut through the rich savory glaze and keep each bite super lively!',
];

export const SERVICES = [
  { id: 'truck', name: 'Onsite Food Truck' },
  { id: 'packs', name: '32-Pc Party Packs' },
  { id: 'truck-drinks', name: 'Truck + Cloud Drinks' },
];
export const ADDONS = [
  { id: 'drinks', name: 'Cloud Drinks Bar' },
  { id: 'rolls', name: 'Hachi Rolls Platter' },
  { id: 'birria', name: 'Birria Taco Station' },
  { id: 'veg', name: 'Veg & Cheese Trays' },
];
export const PIECES_PER_GUEST = 5;
