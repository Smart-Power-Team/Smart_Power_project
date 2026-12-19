export type ApplianceCategory =
  | 'large'
  | 'climate'
  | 'electronics'
  | 'kitchen_small'
  | 'lighting';

export type ApplianceTypeId =
  | 'refrigerator'
  | 'deep_freezer'
  | 'air_conditioner'
  | 'washing_machine'
  | 'dishwasher'
  | 'tv'
  | 'water_heater'
  | 'fan'
  | 'lighting'
  | 'kettle'
  | 'microwave'
  | 'air_fryer'
  | 'vacuum'
  | 'iron'
  | 'space_heater'
  | 'router'
  | 'computer';

export interface ApplianceTypeConfig {
  id: ApplianceTypeId;
  category: ApplianceCategory;
  nameEn: string;
  nameAr: string;
  defaultHours: number;
  defaultQuantity: number;
  cosPhiStandard: number;
  cosPhiInverter?: number;
  dutyCycleStandard: number;
  dutyCycleInverter?: number;
  supportsInverter: boolean;
  defaultIsInverter: boolean;
  sizeLabelEn: string;
  sizeLabelAr: string;
  sizeOptions: { value: string; labelEn: string; labelAr: string; baseWatts: number }[];
  variantLabelEn?: string;
  variantLabelAr?: string;
  variants?: { value: string; labelEn: string; labelAr: string; multiplier: number; isInverter?: boolean }[];
}

export const BRANDS_BY_CATEGORY: Record<ApplianceCategory, string[]> = {
  large: [
    'Toshiba (توشيبا)',
    'Sharp (شارب)',
    'Tornado (تورنيدو)',
    'LG (إل جي)',
    'Samsung (سامسونج)',
    'Fresh (فريش)',
    'Kiriazi (كريازي)',
    'Zanussi (زانوسي)',
    'Beko (بيكو)',
    'Unionaire (يونيون إير)',
    'White Point (وايت بوينت)',
    'White Whale (وايت ويل)',
    'Alaska (ألاسكا)',
    'Passap (باساب)',
    'Ariston (أريستون)',
    'Indesit (إنديست)',
    'Bosch (بوش)',
    'Siemens (سيمنز)',
    'Whirlpool (ويرلبول)',
    'Electrolux (إلكترولوكس)',
    'Miele (ميلي)',
    'Haier (هاير)',
    'Hisense (هايسنس)',
    'Hitachi (هيتاشي)',
    'Panasonic (باناسونيك)',
    'Frigidaire (فريجيدير)',
    'General Electric / GE (جنرال إلكتريك)',
    'Olympic Electric (أوليمبيك إلكتريك)',
    'Universal (يونيفرسال)',
  ],
  climate: [
    'Carrier (كاريير)',
    'Midea (ميديا)',
    'Gree (جري)',
    'Sharp (شارب)',
    'Tornado (تورنيدو)',
    'LG (إل جي)',
    'Samsung (سامسونج)',
    'Fresh (فريش)',
    'Unionaire (يونيون إير)',
    'Daikin (دايكن)',
    'York (يورك)',
    'Trane (ترين)',
    'Americool (أميريكول)',
    'Hisense (هايسنس)',
    'Haier (هاير)',
    'ATA (إيه تي إيه)',
    'El-Araby (العربي)',
    'Nouval (نوفال)',
  ],
  electronics: [
    'Samsung (سامسونج)',
    'LG (إل جي)',
    'Sony (سوني)',
    'Toshiba (توشيبا)',
    'Sharp (شارب)',
    'Tornado (تورنيدو)',
    'TCL (تي سي إل)',
    'Hisense (هايسنس)',
    'Xiaomi (شاومي)',
    'Philips (فيليبس)',
    'ATA (إيه تي إيه)',
    'Jac (جاك)',
    'Skyworth (سكاي وورث)',
    'Unionaire (يونيون إير)',
    'Dell (ديل)',
    'HP (إتش بي)',
    'Lenovo (لينوفو)',
    'Apple (أبل)',
  ],
  kitchen_small: [
    'Tefal (تيفال)',
    'Moulinex (مولينكس)',
    'Braun (براون)',
    'Kenwood (كينوود)',
    'Black+Decker (بلاك آند ديكر)',
    'Philips (فيليبس)',
    'Delonghi (ديلونجي)',
    'Dyson (دايسون)',
    'Mienta (ميانتا)',
    'Fresh (فريش)',
    'Tornado (تورنيدو)',
    'Black & White (بلاك آند وايت)',
    'Sokany (سوكاني)',
    'Karcher (كارشر)',
  ],
  lighting: [
    'Philips (فيليبس)',
    'Osram (أوسرام)',
    'Venus (فينوس)',
    'El-Sewedy (السويدي)',
    'Toshiba (توشيبا)',
    'Schneider (شنايدر)',
  ],
};

export const APPLIANCE_TYPES: ApplianceTypeConfig[] = [
  {
    id: 'refrigerator',
    category: 'large',
    nameEn: 'Refrigerator',
    nameAr: 'ثلاجة',
    defaultHours: 24,
    defaultQuantity: 1,
    cosPhiStandard: 0.84,
    cosPhiInverter: 0.93,
    dutyCycleStandard: 0.48,
    dutyCycleInverter: 0.31,
    supportsInverter: true,
    defaultIsInverter: true,
    sizeLabelEn: 'Capacity (Cubic Feet)',
    sizeLabelAr: 'السعة (بالقدم)',
    sizeOptions: [
      { value: '10ft', labelEn: '10 ft³ (Compact)', labelAr: '١٠ قدم', baseWatts: 115 },
      { value: '12ft', labelEn: '12 ft³', labelAr: '١٢ قدم', baseWatts: 135 },
      { value: '14ft', labelEn: '14 ft³', labelAr: '١٤ قدم', baseWatts: 155 },
      { value: '16ft', labelEn: '16 ft³ (Family)', labelAr: '١٦ قدم (عائلية)', baseWatts: 180 },
      { value: '18ft', labelEn: '18 ft³', labelAr: '١٨ قدم', baseWatts: 205 },
      { value: '20ft', labelEn: '20 ft³', labelAr: '٢٠ قدم', baseWatts: 230 },
      { value: '24ft', labelEn: '24 ft³ (Large)', labelAr: '٢٤ قدم (كبيرة)', baseWatts: 265 },
      { value: '27ft', labelEn: '27 ft³ (Side-by-Side)', labelAr: '٢٧ قدم (بابين متجاورين)', baseWatts: 295 },
    ],
    variantLabelEn: 'Door & Compressor Type',
    variantLabelAr: 'النوع والموتور',
    variants: [
      { value: 'single_door', labelEn: 'Single Door (Standard)', labelAr: 'باب واحد (عادي)', multiplier: 0.88, isInverter: false },
      { value: 'two_door', labelEn: 'Two Doors (No-Frost)', labelAr: 'بابين (نوفروست عادي)', multiplier: 1.0, isInverter: false },
      { value: 'digital_inverter', labelEn: 'Digital Inverter (-35% Energy)', labelAr: 'ديجيتال انفرتر (موفر للطاقة)', multiplier: 0.95, isInverter: true },
    ],
  },
  {
    id: 'deep_freezer',
    category: 'large',
    nameEn: 'Deep Freezer',
    nameAr: 'ديب فريزر',
    defaultHours: 24,
    defaultQuantity: 1,
    cosPhiStandard: 0.84,
    cosPhiInverter: 0.92,
    dutyCycleStandard: 0.45,
    dutyCycleInverter: 0.30,
    supportsInverter: true,
    defaultIsInverter: false,
    sizeLabelEn: 'Capacity / Drawers',
    sizeLabelAr: 'الحجم / عدد الأدراج',
    sizeOptions: [
      { value: '5d', labelEn: '5 Drawers / 200L', labelAr: '٥ درج / ٢٠٠ لتر', baseWatts: 140 },
      { value: '6d', labelEn: '6 Drawers / 250L', labelAr: '٦ درج / ٢٥٠ لتر', baseWatts: 165 },
      { value: '7d', labelEn: '7 Drawers / 300L', labelAr: '٧ درج / ٣٠٠ لتر', baseWatts: 195 },
      { value: 'chest', labelEn: 'Chest Freezer 400L', labelAr: 'أفقي ٤٠٠ لتر', baseWatts: 220 },
    ],
    variantLabelEn: 'Compressor Type',
    variantLabelAr: 'نظام التبريد',
    variants: [
      { value: 'standard', labelEn: 'Standard Compressor', labelAr: 'موتور عادي', multiplier: 1.0, isInverter: false },
      { value: 'inverter', labelEn: 'Digital Inverter', labelAr: 'انفرتر موفر', multiplier: 0.95, isInverter: true },
    ],
  },
  {
    id: 'air_conditioner',
    category: 'climate',
    nameEn: 'Air Conditioner',
    nameAr: 'تكييف هواء',
    defaultHours: 8,
    defaultQuantity: 1,
    cosPhiStandard: 0.86,
    cosPhiInverter: 0.95,
    dutyCycleStandard: 0.72,
    dutyCycleInverter: 0.46,
    supportsInverter: true,
    defaultIsInverter: true,
    sizeLabelEn: 'Cooling Capacity (HP)',
    sizeLabelAr: 'القدرة (بالحصان)',
    sizeOptions: [
      { value: '1.5hp', labelEn: '1.5 HP (12,000 BTU)', labelAr: '١.٥ حصان', baseWatts: 1250 },
      { value: '2.25hp', labelEn: '2.25 HP (18,000 BTU)', labelAr: '٢.٢٥ حصان', baseWatts: 1850 },
      { value: '3hp', labelEn: '3 HP (24,000 BTU)', labelAr: '٣ حصان', baseWatts: 2450 },
      { value: '4hp', labelEn: '4 HP', labelAr: '٤ حصان', baseWatts: 3300 },
      { value: '5hp', labelEn: '5 HP', labelAr: '٥ حصان', baseWatts: 4100 },
    ],
    variantLabelEn: 'Compressor Technology',
    variantLabelAr: 'نوع التكييف',
    variants: [
      { value: 'conventional', labelEn: 'Conventional (Fixed Speed)', labelAr: 'عادي (ثابت السرعة)', multiplier: 1.0, isInverter: false },
      { value: 'inverter', labelEn: 'Inverter (Saves 35-40%)', labelAr: 'انفرتر (يوفر ٣٥-٤٠٪)', multiplier: 0.96, isInverter: true },
    ],
  },
  {
    id: 'washing_machine',
    category: 'large',
    nameEn: 'Washing Machine',
    nameAr: 'غسالة ملابس',
    defaultHours: 1.5,
    defaultQuantity: 1,
    cosPhiStandard: 0.85,
    cosPhiInverter: 0.93,
    dutyCycleStandard: 0.65,
    dutyCycleInverter: 0.45,
    supportsInverter: true,
    defaultIsInverter: true,
    sizeLabelEn: 'Drum Capacity (kg)',
    sizeLabelAr: 'السعة (كيلو)',
    sizeOptions: [
      { value: '7kg', labelEn: '7 kg', labelAr: '٧ كيلو', baseWatts: 1600 },
      { value: '8kg', labelEn: '8 kg', labelAr: '٨ كيلو', baseWatts: 1800 },
      { value: '10kg', labelEn: '10 kg', labelAr: '١٠ كيلو', baseWatts: 2050 },
      { value: '12kg', labelEn: '12 kg', labelAr: '١٢ كيلو', baseWatts: 2250 },
    ],
    variantLabelEn: 'Motor & Heating',
    variantLabelAr: 'نوع الموتور',
    variants: [
      { value: 'standard', labelEn: 'Standard Motor', labelAr: 'عادي', multiplier: 1.0, isInverter: false },
      { value: 'inverter', labelEn: 'Direct Drive Inverter', labelAr: 'انفرتر موفر', multiplier: 0.9, isInverter: true },
    ],
  },
  {
    id: 'dishwasher',
    category: 'large',
    nameEn: 'Dishwasher',
    nameAr: 'غسالة أطباق',
    defaultHours: 1.5,
    defaultQuantity: 1,
    cosPhiStandard: 0.9,
    cosPhiInverter: 0.94,
    dutyCycleStandard: 0.65,
    dutyCycleInverter: 0.48,
    supportsInverter: true,
    defaultIsInverter: false,
    sizeLabelEn: 'Capacity (Persons)',
    sizeLabelAr: 'السعة (أفراد)',
    sizeOptions: [
      { value: '10p', labelEn: '10 Place Settings', labelAr: '١٠ أفراد', baseWatts: 1500 },
      { value: '12p', labelEn: '12 Place Settings', labelAr: '١٢ فرد', baseWatts: 1800 },
      { value: '14p', labelEn: '14 Place Settings', labelAr: '١٤ فرد', baseWatts: 2100 },
    ],
  },
  {
    id: 'tv',
    category: 'electronics',
    nameEn: 'TV / Display',
    nameAr: 'شاشة تلفزيون',
    defaultHours: 6,
    defaultQuantity: 1,
    cosPhiStandard: 0.94,
    dutyCycleStandard: 1.0,
    supportsInverter: false,
    defaultIsInverter: false,
    sizeLabelEn: 'Screen Diagonal (Inches)',
    sizeLabelAr: 'حجم الشاشة (بوصة)',
    // Power scales physically with panel area (inch^2)
    sizeOptions: [
      { value: '32in', labelEn: '32 inch', labelAr: '٣٢ بوصة', baseWatts: 48 },
      { value: '43in', labelEn: '43 inch', labelAr: '٤٣ بوصة', baseWatts: 78 },
      { value: '50in', labelEn: '50 inch', labelAr: '٥٠ بوصة', baseWatts: 105 },
      { value: '55in', labelEn: '55 inch', labelAr: '٥٥ بوصة', baseWatts: 128 },
      { value: '65in', labelEn: '65 inch', labelAr: '٦٥ بوصة', baseWatts: 175 },
      { value: '75in', labelEn: '75 inch', labelAr: '٧٥ بوصة', baseWatts: 230 },
      { value: '85in', labelEn: '85 inch', labelAr: '٨٥ بوصة', baseWatts: 295 },
    ],
    variantLabelEn: 'Panel Technology',
    variantLabelAr: 'نوع الشاشة',
    variants: [
      { value: 'led', labelEn: 'LED / UHD', labelAr: 'LED عادية', multiplier: 1.0 },
      { value: 'qled', labelEn: 'QLED (Higher Brightness)', labelAr: 'QLED سطوع عالي', multiplier: 1.15 },
      { value: 'oled', labelEn: 'OLED (Self-Lit Pixels)', labelAr: 'OLED', multiplier: 1.1 },
    ],
  },
  {
    id: 'water_heater',
    category: 'large',
    nameEn: 'Electric Water Heater',
    nameAr: 'سخان كهرباء',
    defaultHours: 4,
    defaultQuantity: 1,
    cosPhiStandard: 0.99,
    dutyCycleStandard: 0.42,
    supportsInverter: false,
    defaultIsInverter: false,
    sizeLabelEn: 'Tank Capacity (Liters)',
    sizeLabelAr: 'السعة (لتر)',
    sizeOptions: [
      { value: '30L', labelEn: '30 Liters', labelAr: '٣٠ لتر', baseWatts: 1200 },
      { value: '40L', labelEn: '40 Liters', labelAr: '٤٠ لتر', baseWatts: 1500 },
      { value: '50L', labelEn: '50 Liters', labelAr: '٥٠ لتر', baseWatts: 1500 },
      { value: '60L', labelEn: '60 Liters', labelAr: '٦٠ لتر', baseWatts: 1800 },
      { value: '80L', labelEn: '80 Liters', labelAr: '٨٠ لتر', baseWatts: 2000 },
    ],
  },
  {
    id: 'fan',
    category: 'climate',
    nameEn: 'Ceiling / Stand Fan',
    nameAr: 'مروحة سقف / ستاند',
    defaultHours: 10,
    defaultQuantity: 2,
    cosPhiStandard: 0.85,
    dutyCycleStandard: 1.0,
    supportsInverter: false,
    defaultIsInverter: false,
    sizeLabelEn: 'Fan Type & Size',
    sizeLabelAr: 'النوع والحجم',
    sizeOptions: [
      { value: 'stand_16', labelEn: 'Stand / Wall 16"', labelAr: 'ستاند / حائط ١٦ بوصة', baseWatts: 50 },
      { value: 'stand_18', labelEn: 'Stand 18"', labelAr: 'ستاند ١٨ بوصة', baseWatts: 65 },
      { value: 'ceiling_56', labelEn: 'Ceiling 56"', labelAr: 'سقف ٥٦ بوصة', baseWatts: 75 },
    ],
  },
  {
    id: 'lighting',
    category: 'lighting',
    nameEn: 'LED / Spot Lighting',
    nameAr: 'لمبات إضاءة',
    defaultHours: 7,
    defaultQuantity: 10,
    cosPhiStandard: 0.92,
    dutyCycleStandard: 1.0,
    supportsInverter: false,
    defaultIsInverter: false,
    sizeLabelEn: 'Bulb Wattage',
    sizeLabelAr: 'قدرة اللمبة (وات)',
    sizeOptions: [
      { value: '5w', labelEn: '5 W (Spot)', labelAr: '٥ وات (سبوت)', baseWatts: 5 },
      { value: '9w', labelEn: '9 W (LED Bulb)', labelAr: '٩ وات', baseWatts: 9 },
      { value: '12w', labelEn: '12 W (LED Standard)', labelAr: '١٢ وات', baseWatts: 12 },
      { value: '15w', labelEn: '15 W (Bright LED)', labelAr: '١٥ وات', baseWatts: 15 },
      { value: '18w', labelEn: '18 W (LED Tube / Panel)', labelAr: '١٨ وات (نيون ليد)', baseWatts: 18 },
      { value: '24w', labelEn: '24 W (Large Panel)', labelAr: '٢٤ وات', baseWatts: 24 },
      { value: '36w', labelEn: '36 W (High Output)', labelAr: '٣٦ وات', baseWatts: 36 },
    ],
  },
  {
    id: 'kettle',
    category: 'kitchen_small',
    nameEn: 'Electric Kettle',
    nameAr: 'كاتل / غلاية',
    defaultHours: 0.5,
    defaultQuantity: 1,
    cosPhiStandard: 0.99,
    dutyCycleStandard: 1.0,
    supportsInverter: false,
    defaultIsInverter: false,
    sizeLabelEn: 'Capacity / Power',
    sizeLabelAr: 'السعة / القدرة',
    sizeOptions: [
      { value: '1.2L', labelEn: '1.2 L (1500 W)', labelAr: '١.٢ لتر (١٥٠٠ وات)', baseWatts: 1500 },
      { value: '1.7L', labelEn: '1.7 L (2000 W)', labelAr: '١.٧ لتر (٢٠٠٠ وات)', baseWatts: 2000 },
      { value: '2.0L', labelEn: '2.0 L (2200 W)', labelAr: '٢ لتر (٢٢٠٠ وات)', baseWatts: 2200 },
    ],
  },
  {
    id: 'microwave',
    category: 'kitchen_small',
    nameEn: 'Microwave',
    nameAr: 'ميكروويف',
    defaultHours: 0.5,
    defaultQuantity: 1,
    cosPhiStandard: 0.91,
    dutyCycleStandard: 0.85,
    supportsInverter: false,
    defaultIsInverter: false,
    sizeLabelEn: 'Capacity (Liters)',
    sizeLabelAr: 'السعة (لتر)',
    sizeOptions: [
      { value: '20L', labelEn: '20 L (1100 W Input)', labelAr: '٢٠ لتر', baseWatts: 1100 },
      { value: '25L', labelEn: '25 L (1300 W Input)', labelAr: '٢٥ لتر', baseWatts: 1300 },
      { value: '34L', labelEn: '34 L + Grill (1550 W)', labelAr: '٣٤ لتر + شواية', baseWatts: 1550 },
    ],
  },
  {
    id: 'air_fryer',
    category: 'kitchen_small',
    nameEn: 'Air Fryer',
    nameAr: 'إير فراير (قلاية هوائية)',
    defaultHours: 0.75,
    defaultQuantity: 1,
    cosPhiStandard: 0.99,
    dutyCycleStandard: 0.75,
    supportsInverter: false,
    defaultIsInverter: false,
    sizeLabelEn: 'Basket Capacity',
    sizeLabelAr: 'سعة الحلة',
    sizeOptions: [
      { value: '4L', labelEn: '4 Liters (1400 W)', labelAr: '٤ لتر (١٤٠٠ وات)', baseWatts: 1400 },
      { value: '6L', labelEn: '6 Liters (1700 W)', labelAr: '٦ لتر (١٧٠٠ وات)', baseWatts: 1700 },
      { value: '9L', labelEn: '9 Liters Dual (2200 W)', labelAr: '٩ لتر مزدوج (٢٢٠٠ وات)', baseWatts: 2200 },
    ],
  },
  {
    id: 'vacuum',
    category: 'kitchen_small',
    nameEn: 'Vacuum Cleaner',
    nameAr: 'مكنسة كهربائية',
    defaultHours: 0.5,
    defaultQuantity: 1,
    cosPhiStandard: 0.88,
    dutyCycleStandard: 1.0,
    supportsInverter: false,
    defaultIsInverter: false,
    sizeLabelEn: 'Motor Power',
    sizeLabelAr: 'قدرة الموتور',
    sizeOptions: [
      { value: '1600w', labelEn: '1600 W', labelAr: '١٦٠٠ وات', baseWatts: 1600 },
      { value: '2000w', labelEn: '2000 W', labelAr: '٢٠٠٠ وات', baseWatts: 2000 },
      { value: '2400w', labelEn: '2400 W', labelAr: '٢٤٠٠ وات', baseWatts: 2400 },
    ],
  },
  {
    id: 'iron',
    category: 'kitchen_small',
    nameEn: 'Steam Iron',
    nameAr: 'مكواة بخار',
    defaultHours: 0.5,
    defaultQuantity: 1,
    cosPhiStandard: 0.99,
    dutyCycleStandard: 0.60,
    supportsInverter: false,
    defaultIsInverter: false,
    sizeLabelEn: 'Heater Rating',
    sizeLabelAr: 'القدرة',
    sizeOptions: [
      { value: '1800w', labelEn: '1800 W (Standard)', labelAr: '١٨٠٠ وات', baseWatts: 1800 },
      { value: '2400w', labelEn: '2400 W (Steam)', labelAr: '٢٤٠٠ وات', baseWatts: 2400 },
      { value: '2800w', labelEn: '2800 W (Steam Station)', labelAr: '٢٨٠٠ وات (محطة بخار)', baseWatts: 2800 },
    ],
  },
  {
    id: 'space_heater',
    category: 'climate',
    nameEn: 'Space Heater',
    nameAr: 'دفاية كهربائية',
    defaultHours: 4,
    defaultQuantity: 1,
    cosPhiStandard: 0.99,
    dutyCycleStandard: 0.75,
    supportsInverter: false,
    defaultIsInverter: false,
    sizeLabelEn: 'Heating Elements / Fins',
    sizeLabelAr: 'عدد الشمعات / الريش',
    sizeOptions: [
      { value: '1200w', labelEn: 'Halogen 3 Tubes (1200 W)', labelAr: 'هالوجين ٣ شمعة (١٢٠٠ وات)', baseWatts: 1200 },
      { value: '2000w', labelEn: 'Fan / Oil 9 Fins (2000 W)', labelAr: 'مروحة / زيت ٩ ريشة (٢٠٠٠ وات)', baseWatts: 2000 },
      { value: '2500w', labelEn: 'Oil 13 Fins (2500 W)', labelAr: 'زيت ١٣ ريشة (٢٥٠٠ وات)', baseWatts: 2500 },
    ],
  },
  {
    id: 'router',
    category: 'electronics',
    nameEn: 'Wi-Fi Router',
    nameAr: 'راوتر إنترنت',
    defaultHours: 24,
    defaultQuantity: 1,
    cosPhiStandard: 0.92,
    dutyCycleStandard: 1.0,
    supportsInverter: false,
    defaultIsInverter: false,
    sizeLabelEn: 'Router Type',
    sizeLabelAr: 'نوع الراوتر',
    sizeOptions: [
      { value: 'std', labelEn: 'Standard VDSL Router (12 W)', labelAr: 'راوتر VDSL عادي (١٢ وات)', baseWatts: 12 },
      { value: 'mesh', labelEn: 'Dual-Band / Fiber ONT (20 W)', labelAr: 'فايبر / مزدوج التردد (٢٠ وات)', baseWatts: 20 },
    ],
  },
  {
    id: 'computer',
    category: 'electronics',
    nameEn: 'PC / Laptop',
    nameAr: 'كمبيوتر / لابتوب',
    defaultHours: 6,
    defaultQuantity: 1,
    cosPhiStandard: 0.93,
    dutyCycleStandard: 0.85,
    supportsInverter: false,
    defaultIsInverter: false,
    sizeLabelEn: 'System Class',
    sizeLabelAr: 'نوع الجهاز',
    sizeOptions: [
      { value: 'laptop', labelEn: 'Ultrabook / Office Laptop (65 W)', labelAr: 'لابتوب مكتبي (٦٥ وات)', baseWatts: 65 },
      { value: 'gaming_laptop', labelEn: 'Gaming / Pro Laptop (160 W)', labelAr: 'لابتوب ألعاب / جرافيك (١٦٠ وات)', baseWatts: 160 },
      { value: 'desktop', labelEn: 'Desktop PC + Monitor (280 W)', labelAr: 'كمبيوتر مكتبي + شاشة (٢٨٠ وات)', baseWatts: 280 },
      { value: 'workstation', labelEn: 'Gaming / Render PC (500 W)', labelAr: 'جهاز ألعاب / ريندر (٥٠٠ وات)', baseWatts: 500 },
    ],
  },
];

export const VOLTAGE_EGYPT = 220;

export interface ApplianceInputSpec {
  typeId: ApplianceTypeId;
  brand: string;
  sizeValue: string;
  variantValue?: string;
  quantity: number;
  hoursPerDay: number;
  enabled: boolean;
}

export interface ComputedAppliancePhysics {
  typeConfig: ApplianceTypeConfig;
  sizeLabelEn: string;
  sizeLabelAr: string;
  variantLabelEn: string;
  variantLabelAr: string;
  isInverter: boolean;
  voltage: number;
  cosPhi: number;
  dutyCycle: number;
  currentPerUnit: number;
  wattPerUnit: number; // P = V * I * cos(phi)
  effectiveWattsTotal: number;
  dailyKwh: number; // E = (P * N * t / 1000) * dutyCycle
  monthlyKwh: number;
}

export function computeAppliancePhysics(input: ApplianceInputSpec): ComputedAppliancePhysics {
  const typeConfig = APPLIANCE_TYPES.find((t) => t.id === input.typeId) || APPLIANCE_TYPES[0];
  const sizeOpt =
    typeConfig.sizeOptions.find((s) => s.value === input.sizeValue) || typeConfig.sizeOptions[0];
  const variantOpt = typeConfig.variants
    ? typeConfig.variants.find((v) => v.value === input.variantValue) || typeConfig.variants[0]
    : undefined;

  const isInverter = variantOpt?.isInverter ?? typeConfig.defaultIsInverter;
  const cosPhi = isInverter && typeConfig.cosPhiInverter ? typeConfig.cosPhiInverter : typeConfig.cosPhiStandard;
  const dutyCycle =
    isInverter && typeConfig.dutyCycleInverter ? typeConfig.dutyCycleInverter : typeConfig.dutyCycleStandard;

  const nominalWatts = Math.round(sizeOpt.baseWatts * (variantOpt?.multiplier ?? 1));
  // Real electrical current drawn at 220V given power factor cos(phi): I = P_nominal / (V * cosPhi)
  const currentPerUnit = Number((nominalWatts / (VOLTAGE_EGYPT * cosPhi)).toFixed(2));
  // P = V * I * cos(phi)
  const wattPerUnit = Math.round(VOLTAGE_EGYPT * currentPerUnit * cosPhi);

  const qty = Math.max(1, Math.round(input.quantity || 1));
  const hours = Math.max(0, Math.min(24, Number(input.hoursPerDay) || 0));

  const effectiveWattsTotal = input.enabled ? Math.round(wattPerUnit * qty * dutyCycle) : 0;
  const dailyKwh = input.enabled
    ? Number((((wattPerUnit * qty * hours) / 1000) * dutyCycle).toFixed(3))
    : 0;
  const monthlyKwh = Number((dailyKwh * 30).toFixed(2));

  return {
    typeConfig,
    sizeLabelEn: sizeOpt.labelEn,
    sizeLabelAr: sizeOpt.labelAr,
    variantLabelEn: variantOpt?.labelEn || '',
    variantLabelAr: variantOpt?.labelAr || '',
    isInverter,
    voltage: VOLTAGE_EGYPT,
    cosPhi,
    dutyCycle,
    currentPerUnit,
    wattPerUnit,
    effectiveWattsTotal,
    dailyKwh,
    monthlyKwh,
  };
}

/**
 * Egyptian Residential Electricity Tiered Tariff Calculator (kWh/month -> EGP)
 */
export function calculateEgyptianTariff(monthlyKwh: number): {
  monthlyCost: number;
  dailyCost: number;
  effectiveRate: number;
  tierNumber: number;
  tierLabelEn: string;
  tierLabelAr: string;
} {
  if (monthlyKwh <= 0) {
    return {
      monthlyCost: 0,
      dailyCost: 0,
      effectiveRate: 0,
      tierNumber: 1,
      tierLabelEn: 'Tier 1 (0-50 kWh)',
      tierLabelAr: 'الشريحة الأولى (٠-٥٠ ك.و.س)',
    };
  }

  let cost = 0;
  let tierNumber = 1;
  let tierLabelEn = 'Tier 1 (0-50 kWh)';
  let tierLabelAr = 'الشريحة الأولى (٠-٥٠ ك.و.س)';

  if (monthlyKwh <= 50) {
    cost = monthlyKwh * 0.68;
  } else if (monthlyKwh <= 100) {
    cost = 50 * 0.68 + (monthlyKwh - 50) * 0.78;
    tierNumber = 2;
    tierLabelEn = 'Tier 2 (51-100 kWh)';
    tierLabelAr = 'الشريحة الثانية (٥١-١٠٠ ك.و.س)';
  } else if (monthlyKwh <= 200) {
    cost = monthlyKwh * 0.95;
    tierNumber = 3;
    tierLabelEn = 'Tier 3 (0-200 kWh)';
    tierLabelAr = 'الشريحة الثالثة (٠-٢٠٠ ك.و.س)';
  } else if (monthlyKwh <= 350) {
    cost = 200 * 0.95 + (monthlyKwh - 200) * 1.55;
    tierNumber = 4;
    tierLabelEn = 'Tier 4 (201-350 kWh)';
    tierLabelAr = 'الشريحة الرابعة (٢٠١-٣٥٠ ك.و.س)';
  } else if (monthlyKwh <= 650) {
    cost = 200 * 0.95 + 150 * 1.55 + (monthlyKwh - 350) * 1.95;
    tierNumber = 5;
    tierLabelEn = 'Tier 5 (351-650 kWh)';
    tierLabelAr = 'الشريحة الخامسة (٣٥١-٦٥٠ ك.و.س)';
  } else if (monthlyKwh <= 1000) {
    cost = monthlyKwh * 2.10;
    tierNumber = 6;
    tierLabelEn = 'Tier 6 (651-1000 kWh)';
    tierLabelAr = 'الشريحة السادسة (٦٥١-١٠٠٠ ك.و.س)';
  } else {
    cost = monthlyKwh * 2.23;
    tierNumber = 7;
    tierLabelEn = 'Tier 7 (>1000 kWh)';
    tierLabelAr = 'الشريحة السابعة (أكثر من ١٠٠٠ ك.و.س)';
  }

  const monthlyCost = Number(cost.toFixed(2));
  const dailyCost = Number((monthlyCost / 30).toFixed(2));
  const effectiveRate = Number((monthlyCost / monthlyKwh).toFixed(2));

  return {
    monthlyCost,
    dailyCost,
    effectiveRate,
    tierNumber,
    tierLabelEn,
    tierLabelAr,
  };
}
