import { describe, expect, it } from 'vitest';
import { parseBatchIdentifiers, parseSingleIdentifier } from '../cinParser';

describe('parseSingleIdentifier - CIN', () => {
  it('parses a valid listed public company CIN (Reliance-style)', () => {
    const res = parseSingleIdentifier('L17110MH1973PLC019786', 1);
    expect(res.isValid).toBe(true);
    expect(res.entityKind).toBe('Company');
    expect(res.listingStatus).toBe('Listed');
    expect(res.state).toBe('Maharashtra');
    expect(res.yearOfIncorporation).toBe('1973');
    expect(res.companyType).toBe('Public Limited Company');
    expect(res.industryCode).toBe('17110');
    expect(res.registrationNumber).toBe('019786');
    expect(res.errors).toEqual([]);
  });

  it('parses lowercase and trims surrounding whitespace', () => {
    const res = parseSingleIdentifier('  u72900ka2021ptc148291  ', 3);
    expect(res.isValid).toBe(true);
    expect(res.normalized).toBe('U72900KA2021PTC148291');
    expect(res.normalizations).toContain('trimmed whitespace');
    expect(res.normalizations).toContain('uppercased');
    expect(res.listingStatus).toBe('Unlisted');
    expect(res.state).toBe('Karnataka');
    expect(res.yearOfIncorporation).toBe('2021');
    expect(res.companyType).toBe('Private Limited Company');
    expect(res.lineNumber).toBe(3);
  });

  it('supports legacy state codes and RoC sub-jurisdiction codes with notes', () => {
    const tg = parseSingleIdentifier('L23209TG1985GOI005678', 1);
    expect(tg.isValid).toBe(true);
    expect(tg.state).toBe('Telangana');
    expect(tg.advisories.some((a) => a.includes('Legacy code'))).toBe(true);

    const mr = parseSingleIdentifier('U62011MR2024FTC412890', 2);
    expect(mr.isValid).toBe(true);
    expect(mr.state).toBe('Maharashtra');
    expect(mr.advisories.some((a) => a.includes('RoC Mumbai-II'))).toBe(true);
  });

  it('flags exact segment errors when multiple segments are invalid', () => {
    const res = parseSingleIdentifier('X17A10XX2099XYZ000000', 1);
    expect(res.isValid).toBe(false);
    expect(res.listingStatus).toBe('—');
    expect(res.errors.length).toBe(6);
    expect(res.errors[0]).toContain('Position 1');
    expect(res.errors[1]).toContain('Positions 2–6');
    expect(res.errors[2]).toContain('Positions 7–8');
    expect(res.errors[3]).toContain('Positions 9–12');
    expect(res.errors[4]).toContain('Positions 13–15');
    expect(res.errors[5]).toContain('Positions 16–21');
  });

  it('flags wrong length clearly', () => {
    const res = parseSingleIdentifier('L17110MH1973PLC01978', 1);
    expect(res.isValid).toBe(false);
    expect(res.errors[0]).toContain('Expected 21 characters for CIN');
    expect(res.errors[0]).toContain('got 20 characters');
  });

  it('flags internal whitespace as invalid', () => {
    const res = parseSingleIdentifier('L17110 MH 1973 PLC 019786', 1);
    expect(res.isValid).toBe(false);
    expect(res.errors.some((e) => e.includes('internal whitespace'))).toBe(true);
  });

  it('adds advisory for OPC incorporated before 2013', () => {
    const res = parseSingleIdentifier('U62011KA2010OPC123456', 1);
    expect(res.isValid).toBe(true);
    expect(res.advisories.some((a) => a.includes('Companies Act, 2013'))).toBe(true);
  });

  it('does not misclassify hyphenated CIN as LLPIN and retains partial decode', () => {
    const res = parseSingleIdentifier('L17110-MH1973-PLC019786', 1);
    expect(res.entityKind).toBe('Company');
    expect(res.isValid).toBe(false);
    expect(res.errors.some((e) => e.includes('hyphens'))).toBe(true);
    expect(res.listingStatus).toBe('Listed');
    expect(res.state).toBe('Maharashtra');
    expect(res.yearOfIncorporation).toBe('1973');
    expect(res.companyType).toBe('Public Limited Company');
  });

  it('adds cross-field advisory for Listed PTC combination', () => {
    const res = parseSingleIdentifier('L72900KA2021PTC148291', 1);
    expect(res.isValid).toBe(true);
    expect(res.advisories.some((a) => a.includes('uncommon'))).toBe(true);
  });
});

describe('parseSingleIdentifier - LLPIN', () => {
  it('parses a valid LLPIN', () => {
    const res = parseSingleIdentifier('AAA-1234', 1);
    expect(res.isValid).toBe(true);
    expect(res.entityKind).toBe('LLP');
    expect(res.listingStatus).toBe('N/A (LLP)');
    expect(res.state).toBe('Not encoded in LLPIN');
    expect(res.yearOfIncorporation).toBe('Not encoded in LLPIN');
    expect(res.companyType).toBe('Limited Liability Partnership');
  });

  it('flags missing hyphen in LLPIN', () => {
    const res = parseSingleIdentifier('AAA1234', 1);
    expect(res.isValid).toBe(false);
    expect(res.entityKind).toBe('LLP');
    expect(res.errors[0]).toContain('Missing hyphen separator');
    expect(res.errors[0]).toContain('AAA-1234');
  });

  it('flags 0000 sequence number in LLPIN', () => {
    const res = parseSingleIdentifier('AAA-0000', 1);
    expect(res.isValid).toBe(false);
    expect(res.errors.some((e) => e.includes('0000'))).toBe(true);
  });

  it('flags invalid series or sequence characters in LLPIN', () => {
    const res = parseSingleIdentifier('A1A-12B4', 1);
    expect(res.isValid).toBe(false);
    expect(res.errors.length).toBe(2);
  });
});

describe('parseBatchIdentifiers', () => {
  it('skips blank lines and preserves original 1-based line numbers', () => {
    const input = '\nL17110MH1973PLC019786\n\nAAA-1234\n';
    const results = parseBatchIdentifiers(input);
    expect(results).toHaveLength(2);
    expect(results[0].lineNumber).toBe(2);
    expect(results[1].lineNumber).toBe(4);
  });

  it('handles 5,000 lines quickly without error', () => {
    const lines = Array.from({ length: 5000 }, (_, i) =>
      i % 2 === 0 ? 'L17110MH1973PLC019786' : 'AAA-1234'
    ).join('\n');
    const start = performance.now();
    const results = parseBatchIdentifiers(lines);
    const elapsed = performance.now() - start;
    expect(results).toHaveLength(5000);
    expect(elapsed).toBeLessThan(500);
  });
});
