// Single source of truth for products and prices. Used by the pages, the bag and the checkout.

// Fill these in before launch. Anything null shows as a highlighted gap on the site,
// and `npm run build` lists what is missing.
export const COMPANY = {
  legalName: null,
  address: null,
  supportEmail: null,
};

// The money-back promise. Edit it here and every page follows.
// REFUND_DAYS: how long people have after delivery. max: the most one refund can be, in cents (the price of the set).
// One refund per customer. A person issues it in Stripe, so they check these limits, not the code.
export const SET = { name: 'The Set', price: 9900 };
const REFUND_DAYS = 30;
export const GUARANTEE = {
  days: REFUND_DAYS,
  max: SET.price,
  short: `Not for you? Money back within ${REFUND_DAYS} days, up to $${SET.price / 100}, and you keep it after a short survey`,
};
export const REFUND_REASONS = ['I didn’t notice a difference', 'It didn’t agree with me', 'I didn’t like the taste or format', 'My doctor or pharmacist advised against it', 'I stopped my medication', 'I changed my mind', 'Something else'];

// PIN: CHANGE BEFORE GOING LIVE.
// true  = the popup is a demo. It plays in full and gives the code, but saves nothing and sends nothing to Klaviyo.
// false = signups are saved and sent to Klaviyo. Add KLAVIYO_API_KEY and KLAVIYO_LIST_ID first.
// `npm run deploy` refuses to run while this is true.
export const POPUP_DEMO = true;

// The code inside the pull-to-unwrap popup. Change the percentage here and it changes everywhere,
// checkout included. If it has already been used in Stripe, change the code as well.
export const WELCOME = { code: 'ONELINE10', percent: 10 };

export const PRODUCTS = {
  settle: {
    name: 'Settle', price: 3900, env: 'SUPLIFUL_PRODUCT_SETTLE',
    kind: 'Daily GLP-1 support', size: '60 capsules, 30 days',
    head: 'The daily one.',
    blurb: 'Two capsules with water. Ginger, B6, digestive enzymes, a probiotic and eight vitamins and minerals, for days when you’re eating less.',
    claim: 'Supports digestive balance and helps ease occasional queasiness.*',
    how: 'Take 2 capsules a day with water.',
    inside: [
      ['Ginger, peppermint and enzymes', '325 mg blend with bromelain and DigeZyme®'],
      ['A probiotic', 'LactoSpore® Bacillus coagulans, 6 billion CFU'],
      ['Eight vitamins and minerals', 'D3, B6, folate, B12, biotin, iron, magnesium, zinc'],
    ],
    points: ['Ginger, B6 and enzymes for a calmer stomach*', 'Eight vitamins and minerals for smaller meals', 'One bottle covers 30 days'],
    fit: ['You want one everyday capsule', 'Your stomach feels off now and then', 'You’re eating less and want vitamins and minerals covered'],
    skip: ['You already take iron or a full multivitamin', 'You avoid ashwagandha', 'You can’t swallow capsules. Try Settle To Go'],
    why: [
      ['Ginger and peppermint', 'Long used to calm an unsettled stomach.*', 'In a 325 mg blend'],
      ['Digestive enzymes', 'Bromelain and DigeZyme® help break down food.*', 'In the same blend'],
      ['LactoSpore® probiotic', 'Supports digestive balance.*', '6 billion CFU'],
      ['Vitamins B6 and B12', 'Support normal energy metabolism.*', '26 mg and 525 mcg'],
      ['Iron and folate', 'Support normal red blood cells.*', '18 mg and 400 mcg DFE'],
      ['Magnesium, zinc and D3', 'Support normal muscle, immune and bone function.*', '200 mg, 20 mg and 50 mcg'],
    ],
    steps: [['Two capsules', 'Once a day, same time if you can.'], ['A glass of water', 'Swallow whole. No flavor.'], ['That’s it', 'One bottle lasts 30 days.']],
    faq: [
      ['Why so much B12 and B6?', 'Both are far above the Daily Value: 21,875% for B12 and 1,500% for B6. We print it so you can check it against anything else you take and ask your doctor or pharmacist.'],
      ['Can I take it with Settle To Go?', 'They share a probiotic, Bacillus coagulans. Check with your doctor or pharmacist before taking both on the same day.'],
    ],
    know: 'Each serving has 18 mg of iron and includes ashwagandha. If you already take iron or a multivitamin, compare labels first.',
    warnings: 'Contains iron. Keep out of reach of children. Ask a doctor before use if you are pregnant, nursing, under 18 or have a medical condition.',
    made: 'Made in the USA', ships: 'Ships within the US',
    facts: {
      serving: '2 capsules', count: '30',
      rows: [
        ['Vitamin D3 (as cholecalciferol)', '50 mcg', '250%'],
        ['Vitamin B6 (as pyridoxal 5’-phosphate)', '26 mg', '1500%'],
        ['Folate (from L-5-MTHF-Ca)', '400 mcg DFE', '100%'],
        ['Vitamin B12 (as methylcobalamin 1%)', '525 mcg', '21875%'],
        ['Biotin', '5 mcg', '17%'],
        ['Iron (as ferrous bisglycinate chelate)', '18 mg', '100%'],
        ['Magnesium (as magnesium oxide and magnesium citrate)', '200 mg', '48%'],
        ['Zinc (as zinc bisglycinate chelate)', '20 mg', '182%'],
        ['Digestive Comfort & Soothing Blend', '325 mg', '**', 'Gingerols™ Ginger Root Extract, Peppermint Extract (leaf), Bromelain Powder, DigeZyme®'],
        ['LactoSpore® (Bacillus coagulans, 6 Billion CFU)', '166 mg', '**'],
        ['Energy & Vitality Complex', '126 mg', '**', 'Ashwagandha Extract (root), Vitamin B12, Vitamin B6, Folate'],
        ['Nutrient Replenishment Matrix', '22 mg', '**', 'Zinc, Iron, Biotin, Vitamin D3'],
        ['BioPerine® Black Pepper Extract (fruit)', '5 mg', '**'],
      ],
      note: '** Daily Value (DV) not established.',
      other: 'Microcrystalline Cellulose, Medium Chain Triglycerides (MCT Oil), Silicon Dioxide, Magnesium Stearate, Hypromellose (vegetable capsule).',
    },
  },
  'settle-to-go': {
    name: 'Settle To Go', price: 3400, env: 'SUPLIFUL_PRODUCT_SETTLE_TO_GO',
    kind: 'Mixed berry gut strips', size: '30 oral strips, 30 days',
    head: 'The one that lives in your bag.',
    blurb: 'A mixed berry strip that melts on your tongue. No pill and no water. Ten billion CFU of probiotics and three enzymes, in a tin that fits in any bag.',
    claim: 'Supports everyday digestive balance.*',
    how: 'Place 1 strip a day on your tongue and let it dissolve.',
    inside: [
      ['A probiotic', 'Bacillus coagulans, 10 billion CFU'],
      ['Three enzymes', 'Protease, papain and bromelain'],
      ['Mixed berry', 'Sweetened with mannitol, monk fruit and stevia'],
    ],
    points: ['No pill, no water, no measuring', '10 billion CFU of probiotics plus three enzymes', 'One tin covers 30 days'],
    fit: ['You’re tired of swallowing pills', 'You travel, commute or eat out', 'You want digestive support without extra vitamins'],
    skip: ['You want vitamins and minerals too. Try Settle', 'You avoid mannitol or stevia', 'You only buy products made in the USA'],
    why: [
      ['Bacillus coagulans', 'A probiotic that supports digestive balance.*', '10 billion CFU'],
      ['Protease', 'An enzyme that helps break down protein.*', '10 mg'],
      ['Papain', 'An enzyme found in papaya that helps break down protein.*', '15 mg'],
      ['Bromelain', 'An enzyme found in pineapple that helps break down protein.*', '15 mg'],
    ],
    steps: [['One strip', 'Take it from the tin with dry fingers.'], ['On your tongue', 'It tastes of mixed berry.'], ['Let it dissolve', 'Nothing to swallow, nothing to wash.']],
    faq: [
      ['What does it taste like?', 'Mixed berry, sweetened with mannitol, monk fruit and stevia.'],
      ['How is it different from Settle?', 'Settle is a capsule with ginger, vitamins and minerals. Settle To Go is only the probiotic and three enzymes, in a strip you can take anywhere.'],
    ],
    know: 'Settle also contains Bacillus coagulans. If you plan to take both on the same day, check with your doctor or pharmacist.',
    warnings: 'Ask a doctor before use if you are pregnant, nursing, under 18 or have a medical condition.',
    made: 'Made in India', ships: 'Ships within the US',
    facts: {
      serving: '1 oral strip (210 mg)', count: '30',
      rows: [
        ['Bacillus Coagulans (10 Billion CFU)', '50 mg', '†'],
        ['Digestive Enzymatic Blend', '40 mg', ''],
        ['Protease', '10 mg', '†'],
        ['Papain', '15 mg', '†'],
        ['Bromelain', '15 mg', '†'],
      ],
      note: '† Daily Value (DV) not established.',
      other: 'Pullulan, Mannitol, Monk Fruit Extract, Cellulose, Lecithin, Mixed Berry Flavor, Steviol Glycosides.',
    },
  },
  refuel: {
    name: 'Refuel', price: 4200, env: 'SUPLIFUL_PRODUCT_REFUEL',
    kind: 'Creatine + electrolytes', size: 'Lemon, 30 scoops',
    head: 'Eating less? Drink more.',
    blurb: 'One scoop of lemon in a glass of water. Five grams of creatine with sodium, potassium and magnesium, because a smaller appetite makes it easy to forget your glass.',
    claim: 'Supports hydration and muscle strength.*',
    how: 'Mix 1 scoop a day into 6 to 8 oz of water.',
    inside: [
      ['Creatine monohydrate', '5 g in every scoop'],
      ['Electrolytes', 'Sodium 1,000 mg, potassium 200 mg, magnesium 60 mg'],
      ['Lemon', 'Natural flavors and stevia, 22 calories'],
    ],
    points: ['5 g of creatine in every scoop', 'Sodium, potassium and magnesium', 'One jar covers 30 days'],
    fit: ['You forget to drink when you’re not hungry', 'You lift, or you’re starting to', 'You’d rather have a cold drink than another capsule'],
    skip: ['You watch your sodium. One scoop has 1,000 mg', 'You have high blood pressure, heart or kidney disease', 'You already take creatine'],
    why: [
      ['Creatine monohydrate', 'Supports strength alongside resistance exercise.*', '5 g'],
      ['Sodium', 'Helps your body hold on to the water you drink.*', '1,000 mg'],
      ['Potassium', 'Supports normal fluid balance.*', '200 mg'],
      ['Magnesium', 'Supports normal muscle function.*', '60 mg'],
    ],
    steps: [['One scoop', 'Ten grams of lemon powder.'], ['6 to 8 oz of water', 'Colder tastes better.'], ['Stir and sip', 'Any time of day.']],
    faq: [
      ['Is it sweet?', 'It is lemon, sweetened with stevia. Each scoop has 22 calories.'],
      ['Why creatine?', 'It is there to support strength when you pair it with resistance exercise.* It is not a weight loss ingredient, and some people see a small rise on the scale from water when they start.'],
    ],
    know: 'One scoop has 1,000 mg of sodium, 43% of the Daily Value. That is a lot. If you watch your salt, ask your doctor first.',
    warnings: 'Ask a doctor before use if you have high blood pressure, heart disease or kidney disease, if you are pregnant, nursing or under 18, or if you have any other medical condition.',
    made: 'Made in the USA', ships: 'Ships within the US',
    facts: {
      serving: '1 scoop (10 g)', count: '30',
      rows: [
        ['Calories', '22', ''],
        ['Magnesium (as Magnesium Malate)', '60 mg', '14%'],
        ['Sodium (as Sea Salt)', '1,000 mg', '43%'],
        ['Potassium (as Potassium Chloride)', '200 mg', '4%'],
        ['Creatine Monohydrate', '5,000 mg', '***'],
      ],
      note: '*** Daily Value not established.',
      other: 'Natural Flavors, Stevia Extract (Leaf), Silicon Dioxide.',
    },
  },
};

export const IDS = Object.keys(PRODUCTS);
export const MAX_QTY = 10;

// Keeps only known products with whole quantities from 1 to MAX_QTY.
export function cleanCart(input) {
  const cart = {};
  for (const id of IDS) {
    const n = Math.floor(Number(input?.[id]));
    if (n > 0) cart[id] = Math.min(n, MAX_QTY);
  }
  return cart;
}

// One of each always costs the set price, however it got into the bag.
export const validCode = (code) => String(code ?? '').trim().toUpperCase() === WELCOME.code;

export function priceCart(input, code) {
  const cart = cleanCart(input);
  const sets = Math.min(...IDS.map((id) => cart[id] ?? 0));
  const lines = sets ? [{ name: SET.name, detail: IDS.map((id) => PRODUCTS[id].name).join(' + '), unit: SET.price, qty: sets }] : [];
  for (const id of IDS) {
    const qty = (cart[id] ?? 0) - sets;
    if (qty > 0) lines.push({ name: PRODUCTS[id].name, detail: PRODUCTS[id].size, unit: PRODUCTS[id].price, qty });
  }
  const full = IDS.reduce((s, id) => s + (cart[id] ?? 0) * PRODUCTS[id].price, 0);
  const total = lines.reduce((s, l) => s + l.unit * l.qty, 0);
  const off = validCode(code) ? Math.round((total * WELCOME.percent) / 100) : 0;
  return { cart, sets, lines, total: total - off, saved: full - total, off };
}

export const money = (cents) => '$' + (cents % 100 ? (cents / 100).toFixed(2) : cents / 100);

// Shared by the popup and the server, so both say the same thing.
export function cleanContact({ email, phone, texts } = {}) {
  const e = String(email ?? '').trim().toLowerCase();
  let p = String(phone ?? '').replace(/\D/g, '');
  if (p.length === 11 && p[0] === '1') p = p.slice(1);
  if (!e && !p) return { error: 'Add your email or phone number first.' };
  if (e && (e.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e))) return { error: 'That email doesn’t look right.' };
  if (p && !/^[2-9]\d{9}$/.test(p)) return { error: 'That doesn’t look like a US phone number.' };
  if (p && texts !== true) return { error: 'Tick the box to agree to texts, or leave your number out.' };
  return { email: e || null, phone: p ? `+1${p}` : null };
}

export function cleanRefund({ email, products, reason, better, reaction } = {}) {
  const who = cleanContact({ email });
  if (who.error) return { error: String(email ?? '').trim() ? who.error : 'Add the email you ordered with.' };
  const items = IDS.filter((id) => Array.isArray(products) && products.includes(id));
  if (!items.length) return { error: 'Pick at least one product.' };
  if (!REFUND_REASONS.includes(reason)) return { error: 'Pick the reason that fits best.' };
  if (reaction !== 'yes' && reaction !== 'no') return { error: 'Tell us whether you had a reaction.' };
  return { email: who.email, products: items, reason, better: String(better ?? '').trim().slice(0, 2000), reaction };
}
