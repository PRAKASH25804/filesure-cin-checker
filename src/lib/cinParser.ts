import { COMPANY_TYPES, NIC_DIVISIONS, STATE_CODES } from '../data/mcaCodes';

export type EntityKind = 'Company' | 'LLP' | 'Unknown';
export type ListingStatus = 'Listed' | 'Unlisted' | 'N/A (LLP)' | '—';

export interface CodeSegment {
  label: string;
  positions: string;
  value: string;
  valid: boolean;
  description: string;
  error?: string;
}

export interface ParsedIdentifier {
  id: string;
  lineNumber: number;
  rawInput: string;
  normalized: string;
  normalizations: string[];
  isValid: boolean;
  entityKind: EntityKind;
  listingStatus: ListingStatus;
  state: string;
  stateNote?: string;
  yearOfIncorporation: string;
  companyType: string;
  companyTypeCode?: string;
  industryCode?: string;
  industryDescription?: string;
  registrationNumber?: string;
  errors: string[];
  advisories: string[];
  segments: CodeSegment[];
}

const MIN_INCORPORATION_YEAR = 1857;

function getCurrentYear(): number {
  return new Date().getFullYear();
}

function detectNormalizations(rawLine: string, trimmed: string, upper: string): string[] {
  const notes: string[] = [];
  if (rawLine !== trimmed) {
    notes.push('trimmed whitespace');
  }
  if (trimmed !== upper) {
    notes.push('uppercased');
  }
  return notes;
}

function parseLLPIN(
  rawInput: string,
  normalized: string,
  normalizations: string[],
  lineNumber: number,
  id: string
): ParsedIdentifier {
  const errors: string[] = [];
  const advisories: string[] = [];

  if (/\s/.test(normalized)) {
    errors.push('Contains internal whitespace — remove spaces around the hyphen (expected AAA-1234).');
  }

  const compact = normalized.replace(/\s+/g, '');

  // Handle missing hyphen case like AAA1234
  if (!compact.includes('-')) {
    if (/^[A-Z]{3}[0-9]{4}$/.test(compact)) {
      errors.push(
        `Missing hyphen separator — LLPIN must be formatted as "${compact.slice(0, 3)}-${compact.slice(3)}" (3 letters, hyphen, 4 digits).`
      );
    } else {
      errors.push(
        `Expected 8-character LLPIN (e.g., AAA-1234) or 21-character CIN, got ${compact.length} characters.`
      );
    }

    return {
      id,
      lineNumber,
      rawInput,
      normalized: compact,
      normalizations,
      isValid: false,
      entityKind: 'LLP',
      listingStatus: 'N/A (LLP)',
      state: 'Not encoded in LLPIN',
      yearOfIncorporation: 'Not encoded in LLPIN',
      companyType: 'Limited Liability Partnership',
      errors,
      advisories,
      segments: [
        {
          label: 'LLPIN',
          positions: '1–8',
          value: compact,
          valid: false,
          description: 'Invalid LLPIN format',
          error: errors[0],
        },
      ],
    };
  }

  const parts = compact.split('-');
  if (parts.length !== 2) {
    errors.push('LLPIN must contain exactly one hyphen separating 3 letters and 4 digits (e.g., AAA-1234).');
  }

  const series = parts[0] ?? '';
  const sequence = parts[1] ?? '';

  const seriesValid = /^[A-Z]{3}$/.test(series);
  if (!seriesValid) {
    errors.push(
      `Series prefix ("${series || 'empty'}") must be exactly 3 uppercase letters A–Z.`
    );
  }

  const seqFormatValid = /^[0-9]{4}$/.test(sequence);
  const seqNonZero = sequence !== '0000';
  const seqValid = seqFormatValid && seqNonZero;
  if (!seqFormatValid) {
    errors.push(
      `Sequence number ("${sequence || 'empty'}") must be exactly 4 numeric digits 0–9.`
    );
  } else if (!seqNonZero) {
    errors.push('Sequence number cannot be "0000".');
  }

  const isValid = errors.length === 0;
  if (isValid) {
    advisories.push(
      'LLPINs are sequential identifiers assigned by MCA and do not embed state or incorporation year.'
    );
  }

  return {
    id,
    lineNumber,
    rawInput,
    normalized: compact,
    normalizations,
    isValid,
    entityKind: 'LLP',
    listingStatus: 'N/A (LLP)',
    state: 'Not encoded in LLPIN',
    yearOfIncorporation: 'Not encoded in LLPIN',
    companyType: 'Limited Liability Partnership',
    registrationNumber: seqValid ? sequence : undefined,
    errors,
    advisories,
    segments: [
      {
        label: 'Series Code',
        positions: '1–3',
        value: series || '—',
        valid: seriesValid,
        description: 'Alphabetical incorporation series',
        error: seriesValid ? undefined : 'Must be 3 letters (A–Z)',
      },
      {
        label: 'Separator',
        positions: '4',
        value: '-',
        valid: parts.length === 2,
        description: 'Mandatory hyphen separator',
        error: parts.length === 2 ? undefined : 'Exactly one hyphen required',
      },
      {
        label: 'Sequence No.',
        positions: '5–8',
        value: sequence || '—',
        valid: seqValid,
        description: '4-digit sequential LLP number',
        error: seqValid ? undefined : 'Must be 4 digits (not 0000)',
      },
    ],
  };
}

function parseCIN(
  rawInput: string,
  normalized: string,
  normalizations: string[],
  lineNumber: number,
  id: string
): ParsedIdentifier {
  const errors: string[] = [];
  const advisories: string[] = [];
  const currentYear = getCurrentYear();

  const hasWhitespace = /\s/.test(normalized);
  const hasHyphens = normalized.includes('-');

  if (hasWhitespace) {
    errors.push('Contains internal whitespace — remove spaces between CIN segments.');
  }
  if (hasHyphens) {
    errors.push('Contains hyphens — a CIN must be 21 contiguous characters without hyphens.');
  }

  // Strip spaces & hyphens for best-effort segment decoding
  const stripped = normalized.replace(/[\s-]+/g, '');
  const compact = normalized.replace(/\s+/g, '');

  if (/[^A-Z0-9]/.test(stripped)) {
    errors.push('Contains invalid special characters — a CIN only uses letters A–Z and digits 0–9.');
  }

  if (stripped.length !== 21) {
    errors.push(
      `Expected 21 characters for CIN (or 8-character AAA-1234 for LLPIN), got ${stripped.length} character${stripped.length === 1 ? '' : 's'}.`
    );

    return {
      id,
      lineNumber,
      rawInput,
      normalized: compact,
      normalizations,
      isValid: false,
      entityKind: stripped.length >= 15 ? 'Company' : 'Unknown',
      listingStatus: '—',
      state: '—',
      yearOfIncorporation: '—',
      companyType: '—',
      errors,
      advisories,
      segments: [
        {
          label: 'Input',
          positions: `1–${compact.length || 1}`,
          value: compact,
          valid: false,
          description: `Length mismatch (${stripped.length}/21 chars)`,
          error: errors[0],
        },
      ],
    };
  }

  // Exact 21-character segment extraction (on stripped so separator-only errors still show partial decode)
  const listingChar = stripped.slice(0, 1);
  const industryCode = stripped.slice(1, 6);
  const stateCode = stripped.slice(6, 8);
  const yearStr = stripped.slice(8, 12);
  const typeCode = stripped.slice(12, 15);
  const regNumber = stripped.slice(15, 21);

  // 1. Listing Status (Pos 1)
  const listingValid = listingChar === 'L' || listingChar === 'U';
  const listingStatus: ListingStatus =
    listingChar === 'L' ? 'Listed' : listingChar === 'U' ? 'Unlisted' : '—';
  if (!listingValid) {
    errors.push(
      `Position 1 ("${listingChar}"): Listing status must be "L" (Listed) or "U" (Unlisted).`
    );
  }

  // 2. Industry / NIC Code (Pos 2-6)
  const industryValid = /^[0-9]{5}$/.test(industryCode);
  const nicDivision = NIC_DIVISIONS[industryCode.slice(0, 2)];
  if (!industryValid) {
    errors.push(
      `Positions 2–6 ("${industryCode}"): Industry code must be 5 numeric digits (NIC code).`
    );
  }

  // 3. State / RoC Code (Pos 7-8)
  const stateLettersValid = /^[A-Z]{2}$/.test(stateCode);
  const stateInfo = STATE_CODES[stateCode];
  const stateValid = stateLettersValid && Boolean(stateInfo);
  if (!stateLettersValid) {
    errors.push(
      `Positions 7–8 ("${stateCode}"): State/RoC code must be 2 uppercase letters.`
    );
  } else if (!stateInfo) {
    errors.push(
      `Positions 7–8 ("${stateCode}"): Unrecognized Indian State or MCA RoC jurisdiction code.`
    );
  }

  // 4. Year of Incorporation (Pos 9-12)
  const yearDigitsValid = /^[0-9]{4}$/.test(yearStr);
  const yearNum = yearDigitsValid ? Number(yearStr) : NaN;
  const yearValid =
    yearDigitsValid && yearNum >= MIN_INCORPORATION_YEAR && yearNum <= currentYear;
  if (!yearDigitsValid) {
    errors.push(
      `Positions 9–12 ("${yearStr}"): Year of incorporation must be 4 numeric digits.`
    );
  } else if (yearNum < MIN_INCORPORATION_YEAR) {
    errors.push(
      `Positions 9–12 ("${yearStr}"): Year ${yearStr} predates Indian corporate registration (${MIN_INCORPORATION_YEAR}).`
    );
  } else if (yearNum > currentYear) {
    errors.push(
      `Positions 9–12 ("${yearStr}"): Year of incorporation cannot be in the future (>${currentYear}).`
    );
  }

  // 5. Company Type (Pos 13-15)
  const typeLettersValid = /^[A-Z]{3}$/.test(typeCode);
  const typeInfo = COMPANY_TYPES[typeCode];
  const typeValid = typeLettersValid && Boolean(typeInfo);
  if (!typeLettersValid) {
    errors.push(
      `Positions 13–15 ("${typeCode}"): Company type must be 3 uppercase letters.`
    );
  } else if (!typeInfo) {
    errors.push(
      `Positions 13–15 ("${typeCode}"): Unrecognized MCA company type (expected PTC, PLC, OPC, NPL, GOI, SGC, FTC, FLC, ULL, or ULT).`
    );
  }

  // 6. Registration Number (Pos 16-21)
  const regDigitsValid = /^[0-9]{6}$/.test(regNumber);
  const regNonZero = regNumber !== '000000';
  const regValid = regDigitsValid && regNonZero;
  if (!regDigitsValid) {
    errors.push(
      `Positions 16–21 ("${regNumber}"): RoC registration number must be 6 numeric digits.`
    );
  } else if (!regNonZero) {
    errors.push(
      `Positions 16–21 ("${regNumber}"): RoC registration number cannot be "000000".`
    );
  }

  // Cross-field & compliance advisories (shown on valid format or partial decode)
  if (typeCode === 'OPC' && yearValid && yearNum < 2013) {
    advisories.push(
      `One Person Company (OPC) was introduced under the Companies Act, 2013 — incorporation year ${yearStr} is unusually early.`
    );
  }
  if (listingChar === 'L' && (typeCode === 'PTC' || typeCode === 'OPC')) {
    advisories.push(
      `Listed ("L") status with ${typeCode} is uncommon — equity shares of Private/OPC entities cannot be publicly listed (only debt securities may list).`
    );
  }
  if (stateInfo?.note) {
    advisories.push(`${stateCode}: ${stateInfo.note}.`);
  }

  const segments: CodeSegment[] = [
    {
      label: 'Listing',
      positions: '1',
      value: listingChar,
      valid: listingValid,
      description: listingValid ? listingStatus : 'Must be L or U',
      error: listingValid ? undefined : 'Must be L (Listed) or U (Unlisted)',
    },
    {
      label: 'NIC Code',
      positions: '2–6',
      value: industryCode,
      valid: industryValid,
      description: industryValid
        ? nicDivision
          ? `Div ${industryCode.slice(0, 2)}: ${nicDivision}`
          : '5-digit NIC industry code'
        : 'Must be 5 digits',
      error: industryValid ? undefined : 'Must be 5 numeric digits',
    },
    {
      label: 'State / RoC',
      positions: '7–8',
      value: stateCode,
      valid: stateValid,
      description: stateInfo ? stateInfo.name : 'Unknown State/RoC code',
      error: stateValid ? undefined : 'Unrecognized State/RoC code',
    },
    {
      label: 'Year',
      positions: '9–12',
      value: yearStr,
      valid: yearValid,
      description: yearValid ? `Incorporated in ${yearStr}` : 'Invalid year',
      error: yearValid ? undefined : `Must be ${MIN_INCORPORATION_YEAR}–${currentYear}`,
    },
    {
      label: 'Type',
      positions: '13–15',
      value: typeCode,
      valid: typeValid,
      description: typeInfo ? typeInfo.shortLabel : 'Unknown company type',
      error: typeValid ? undefined : 'Unrecognized company type',
    },
    {
      label: 'Reg. No.',
      positions: '16–21',
      value: regNumber,
      valid: regValid,
      description: regValid ? `RoC Serial #${regNumber}` : 'Invalid serial number',
      error: regValid ? undefined : 'Must be 6 digits (not 000000)',
    },
  ];

  return {
    id,
    lineNumber,
    rawInput,
    normalized: compact,
    normalizations,
    isValid: errors.length === 0,
    entityKind: 'Company',
    listingStatus,
    state: stateInfo ? stateInfo.name : `Invalid (${stateCode})`,
    stateNote: stateInfo?.note,
    yearOfIncorporation: yearValid ? yearStr : `Invalid (${yearStr})`,
    companyType: typeInfo ? typeInfo.label : `Invalid (${typeCode})`,
    companyTypeCode: typeCode,
    industryCode: industryValid ? industryCode : undefined,
    industryDescription: nicDivision,
    registrationNumber: regValid ? regNumber : undefined,
    errors,
    advisories,
    segments,
  };
}

/**
 * Decide whether an input looks like an LLPIN (vs a CIN) by structure and length.
 * Hyphenated CINs (e.g. L17110-MH1973-PLC019786) are NOT classified as LLPIN.
 */
function isLLPINCandidate(compact: string): boolean {
  // Standard or slightly malformed LLPIN: 2-4 chars, single hyphen, 3-5 chars (e.g. AAA-1234, A1A-12B4, AAA-0000)
  if (/^[A-Z0-9]{2,4}-[A-Z0-9]{3,5}$/.test(compact)) {
    return true;
  }
  // Missing-hyphen LLPIN: exactly 3 letters + 4 digits (e.g. AAA1234)
  if (/^[A-Z]{3}[0-9]{4}$/.test(compact)) {
    return true;
  }
  return false;
}

/**
 * Parse a single line into a structured CIN or LLPIN validation result.
 */
export function parseSingleIdentifier(
  rawLine: string,
  lineNumber: number
): ParsedIdentifier {
  const trimmed = rawLine.trim();
  const normalized = trimmed.toUpperCase();
  const normalizations = detectNormalizations(rawLine, trimmed, normalized);
  const compact = normalized.replace(/\s+/g, '');
  const id = `line-${lineNumber}-${compact}`;

  if (isLLPINCandidate(compact)) {
    return parseLLPIN(trimmed, normalized, normalizations, lineNumber, id);
  }

  return parseCIN(trimmed, normalized, normalizations, lineNumber, id);
}

/**
 * Parse a multi-line string of CINs and LLPINs (one per line).
 * Skips empty lines while preserving original 1-based line numbers.
 */
export function parseBatchIdentifiers(input: string): ParsedIdentifier[] {
  if (!input.trim()) {
    return [];
  }

  const lines = input.split(/\r?\n/);
  const results: ParsedIdentifier[] = [];

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (line.trim().length === 0) {
      continue;
    }
    results.push(parseSingleIdentifier(line, i + 1));
  }

  return results;
}
