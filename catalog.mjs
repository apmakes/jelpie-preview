// Single source of truth for products and prices. Used by the pages, the bag and the checkout.

// Fill these in before launch. Anything null shows as a highlighted gap on the site,
// and `npm run build` lists what is missing.
export const COMPANY = {
  legalName: null,
  address: null,
  supportEmail: null,
  returnsPolicy: null,
};

export const SET = { name: 'The Set', price: 9900 };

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
export function priceCart(input) {
  const cart = cleanCart(input);
  const sets = Math.min(...IDS.map((id) => cart[id] ?? 0));
  const lines = sets ? [{ name: SET.name, detail: IDS.map((id) => PRODUCTS[id].name).join(' + '), unit: SET.price, qty: sets }] : [];
  for (const id of IDS) {
    const qty = (cart[id] ?? 0) - sets;
    if (qty > 0) lines.push({ name: PRODUCTS[id].name, detail: PRODUCTS[id].size, unit: PRODUCTS[id].price, qty });
  }
  const full = IDS.reduce((s, id) => s + (cart[id] ?? 0) * PRODUCTS[id].price, 0);
  const total = lines.reduce((s, l) => s + l.unit * l.qty, 0);
  return { cart, sets, lines, total, saved: full - total };
}

export const money = (cents) => '$' + (cents % 100 ? (cents / 100).toFixed(2) : cents / 100);
