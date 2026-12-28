export interface StateInfo {
  name: string;
  note?: string;
}

/**
 * MCA 2-letter State and RoC sub-jurisdiction codes (positions 7-8 of a 21-char CIN).
 * Includes all 28 states, 8 union territories, legacy codes (OR, TG, UR),
 * and decentralized RoC sub-jurisdiction codes (DC, MR, ME, PN, UW, WR).
 */
export const STATE_CODES: Record<string, StateInfo> = {
  AN: { name: 'Andaman and Nicobar Islands' },
  AP: { name: 'Andhra Pradesh' },
  AR: { name: 'Arunachal Pradesh' },
  AS: { name: 'Assam' },
  BR: { name: 'Bihar' },
  CH: { name: 'Chandigarh' },
  CT: { name: 'Chhattisgarh' },
  DC: { name: 'Delhi', note: 'RoC Delhi-II (sub-jurisdiction)' },
  DD: { name: 'Dadra & Nagar Haveli and Daman & Diu', note: 'Daman & Diu RoC' },
  DL: { name: 'Delhi' },
  DN: { name: 'Dadra & Nagar Haveli and Daman & Diu', note: 'Dadra & Nagar Haveli RoC' },
  GA: { name: 'Goa' },
  GJ: { name: 'Gujarat' },
  HP: { name: 'Himachal Pradesh' },
  HR: { name: 'Haryana' },
  JH: { name: 'Jharkhand' },
  JK: { name: 'Jammu and Kashmir' },
  KA: { name: 'Karnataka' },
  KL: { name: 'Kerala' },
  LA: { name: 'Ladakh' },
  LD: { name: 'Lakshadweep' },
  ME: { name: 'Maharashtra', note: 'RoC Nagpur (sub-jurisdiction)' },
  MH: { name: 'Maharashtra' },
  ML: { name: 'Meghalaya' },
  MN: { name: 'Manipur' },
  MP: { name: 'Madhya Pradesh' },
  MR: { name: 'Maharashtra', note: 'RoC Mumbai-II (sub-jurisdiction)' },
  MZ: { name: 'Mizoram' },
  NL: { name: 'Nagaland' },
  OD: { name: 'Odisha' },
  OR: { name: 'Odisha', note: 'Legacy code (newer filings use OD)' },
  PB: { name: 'Punjab' },
  PN: { name: 'Maharashtra', note: 'RoC Pune (sub-jurisdiction)' },
  PY: { name: 'Puducherry' },
  RJ: { name: 'Rajasthan' },
  SK: { name: 'Sikkim' },
  TG: { name: 'Telangana', note: 'Legacy code (newer filings use TS)' },
  TN: { name: 'Tamil Nadu' },
  TR: { name: 'Tripura' },
  TS: { name: 'Telangana' },
  UP: { name: 'Uttar Pradesh' },
  UR: { name: 'Uttarakhand', note: 'Legacy code (newer filings use UT)' },
  UT: { name: 'Uttarakhand' },
  UW: { name: 'Uttar Pradesh', note: 'RoC UP-II / Noida (sub-jurisdiction)' },
  WB: { name: 'West Bengal' },
  WR: { name: 'West Bengal', note: 'RoC Kolkata-II (sub-jurisdiction)' },
};

export interface CompanyTypeInfo {
  label: string;
  shortLabel: string;
  description: string;
}

/**
 * MCA 3-letter Company Type / Ownership codes (positions 13-15 of a 21-char CIN).
 */
export const COMPANY_TYPES: Record<string, CompanyTypeInfo> = {
  PTC: {
    label: 'Private Limited Company',
    shortLabel: 'Private Limited',
    description: 'Closely held company with restricted share transferability',
  },
  PLC: {
    label: 'Public Limited Company',
    shortLabel: 'Public Limited',
    description: 'Company permitted to offer shares to the public',
  },
  OPC: {
    label: 'One Person Company',
    shortLabel: 'One Person Company',
    description: 'Private company incorporated with a single member (Companies Act, 2013)',
  },
  NPL: {
    label: 'Not-for-Profit Company (Section 8)',
    shortLabel: 'Section 8 / Non-Profit',
    description: 'Licensed non-profit entity promoting charitable, social, or educational objects',
  },
  GOI: {
    label: 'Central Government Company',
    shortLabel: 'Central Govt. Company',
    description: 'Company with >= 51% paid-up share capital held by the Central Government',
  },
  SGC: {
    label: 'State Government Company',
    shortLabel: 'State Govt. Company',
    description: 'Company with >= 51% paid-up share capital held by a State Government',
  },
  FTC: {
    label: 'Foreign Company Subsidiary (Private)',
    shortLabel: 'Foreign Subsidiary',
    description: 'Indian private subsidiary of a body corporate incorporated outside India',
  },
  FLC: {
    label: 'Financial Leasing / Foreign Public Subsidiary',
    shortLabel: 'Financial Leasing / Foreign Sub.',
    description: 'Financial leasing company or public subsidiary of a foreign company',
  },
  ULL: {
    label: 'Public Unlimited Liability Company',
    shortLabel: 'Public Unlimited',
    description: 'Public company where member liability is unlimited',
  },
  ULT: {
    label: 'Private Unlimited Liability Company',
    shortLabel: 'Private Unlimited',
    description: 'Private company where member liability is unlimited',
  },
};

/**
 * Major NIC-2008 2-digit division prefixes for helpful industry context.
 */
export const NIC_DIVISIONS: Record<string, string> = {
  '01': 'Agriculture & Crop Production',
  '02': 'Forestry & Logging',
  '03': 'Fishing & Aquaculture',
  '05': 'Mining of Coal & Lignite',
  '06': 'Extraction of Crude Petroleum & Natural Gas',
  '07': 'Mining of Metal Ores',
  '08': 'Other Mining & Quarrying',
  '10': 'Manufacture of Food Products',
  '11': 'Manufacture of Beverages',
  '13': 'Manufacture of Textiles (NIC-2008)',
  '14': 'Manufacture of Wearing Apparel',
  '17': 'Textiles (NIC-2004) / Paper Products (NIC-2008)',
  '19': 'Coke & Refined Petroleum Products',
  '20': 'Chemicals & Chemical Products',
  '21': 'Pharmaceuticals & Medicinal Products',
  '22': 'Rubber & Plastics Products',
  '23': 'Non-Metallic Mineral Products',
  '24': 'Manufacture of Basic Metals',
  '25': 'Fabricated Metal Products',
  '26': 'Computer, Electronic & Optical Products',
  '27': 'Electrical Equipment',
  '28': 'Machinery & Equipment',
  '29': 'Motor Vehicles & Trailers',
  '30': 'Other Transport Equipment',
  '35': 'Electricity, Gas, Steam & Air Conditioning',
  '36': 'Water Collection, Treatment & Supply',
  '41': 'Construction of Buildings',
  '42': 'Civil Engineering',
  '43': 'Specialized Construction Activities',
  '45': 'Wholesale & Retail Trade of Motor Vehicles',
  '46': 'Wholesale Trade',
  '47': 'Retail Trade',
  '49': 'Land Transport & Pipelines',
  '50': 'Water Transport',
  '51': 'Air Transport',
  '52': 'Warehousing & Support for Transportation',
  '53': 'Postal & Courier Activities',
  '55': 'Accommodation & Hospitality',
  '56': 'Food & Beverage Service Activities',
  '58': 'Publishing Activities',
  '59': 'Motion Picture, Video & Sound Production',
  '60': 'Programming & Broadcasting',
  '61': 'Telecommunications',
  '62': 'Computer Programming, Consultancy & IT Services',
  '63': 'Information Service Activities',
  '64': 'Financial Service Activities (excl. Insurance)',
  '65': 'Insurance, Reinsurance & Pension Funding',
  '66': 'Auxiliary Financial & Insurance Activities',
  '68': 'Real Estate Activities',
  '69': 'Legal & Accounting Activities',
  '70': 'Head Offices & Management Consultancy',
  '71': 'Architecture & Engineering Activities',
  '72': 'Scientific Research & Development',
  '73': 'Advertising & Market Research',
  '74': 'Other Professional, Scientific & Technical Activities',
  '77': 'Rental & Leasing Activities',
  '78': 'Employment Activities',
  '79': 'Travel Agency & Tour Operator Activities',
  '80': 'Security & Investigation Activities',
  '82': 'Office Admin & Business Support',
  '84': 'Public Administration & Defence',
  '85': 'Education',
  '86': 'Human Health Activities',
  '90': 'Creative, Arts & Entertainment',
  '93': 'Sports, Amusement & Recreation',
  '96': 'Other Personal Service Activities',
};

export const SAMPLE_BATCH = [
  'L17110MH1973PLC019786',
  'U72900KA2021PTC148291',
  'U74999DL2019OPC345120',
  'U85100TN2016NPL112345',
  'L23209TG1985GOI005678',
  'U62011MR2024FTC412890',
  'AAA-1234',
  'AAB-9087',
  'L17110MH1973PLC01978',
  'X17110XX2099XYZ000000',
  'L17110-MH1973-PLC019786',
  'L72900KA2021PTC148291',
].join('\n');
