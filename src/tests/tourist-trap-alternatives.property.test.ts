import * as fc from 'fast-check';
import { ResponseFormatter } from '../components/ResponseFormatter';
import { Verdict, PlaceInfo } from '../types/interfaces';

// **Feature: tourist-local-reality-checker, Property 6: Tourist trap alternative provision**
// **Validates: Requirements 3.1, 3.2**

describe('Tourist Trap Alternatives Property Tests', () => {
  const formatter = new ResponseFormatter();

  test('Property 6: Tourist trap alternative provision', () => {
    fc.assert(
      fc.property(
        fc.record({
          category: fc.constantFrom('Tourist Trap'),
          emoji: fc.constantFrom('❌'),
          reasoning: fc.string({ minLength: 10, maxLength: 200 })
        }),
        fc.option(fc.record({
          name: fc.string({ minLength: 1, maxLength: 50 }),
          category: fc.constantFrom('tourist_trap'),
          description: fc.string({ minLength: 10, maxLength: 200 }),
          localAlternative: fc.option(fc.string({ minLength: 5, maxLength: 100 })),
          culturalTips: fc.array(fc.string({ minLength: 5, maxLength: 100 }), { maxLength: 5 })
        })),
        fc.array(fc.string({ minLength: 5, maxLength: 50 }), { maxLength: 3 }),
        (verdict: Verdict, placeInfo: PlaceInfo | null, alternatives: string[]) => {
          // Property: Tourist traps should include local alternative or fallback message
          const response = formatter.formatResponse(verdict, placeInfo, alternatives, []);
          
          // Property: Local alternative section should never be empty
          expect(response.localAlternative).toBeTruthy();
          expect(response.localAlternative.length).toBeGreaterThan(0);
          
          // Property: Should either provide alternative or standard fallback message
          const hasAlternative = alternatives.length > 0 || (placeInfo?.localAlternative);
          const hasFallback = response.localAlternative === 'No local alternative defined in product.md.';
          
          expect(hasAlternative || hasFallback).toBe(true);
          
          // Property: If alternatives provided, should use first one
          if (alternatives.length > 0) {
            expect(response.localAlternative).toBe(alternatives[0]);
          } else if (placeInfo?.localAlternative) {
            expect(response.localAlternative).toBe(placeInfo.localAlternative);
          } else {
            expect(response.localAlternative).toBe('No local alternative defined in product.md.');
          }
        }
      ),
      { numRuns: 100 }
    );
  });

  test('Property 6a: Alternative prioritization', () => {
    fc.assert(
      fc.property(
        fc.array(fc.string({ minLength: 5, maxLength: 50 }), { minLength: 1, maxLength: 5 }),
        fc.option(fc.string({ minLength: 5, maxLength: 50 })),
        (alternatives: string[], placeAlternative: string | null) => {
          const verdict: Verdict = {
            category: 'Tourist Trap',
            emoji: '❌',
            reasoning: 'Test reasoning'
          };

          const placeInfo: PlaceInfo | null = placeAlternative ? {
            name: 'Test Place',
            category: 'tourist_trap',
            description: 'Test description',
            localAlternative: placeAlternative,
            culturalTips: []
          } : null;

          // Property: Alternatives array should take priority over place info
          const response = formatter.formatResponse(verdict, placeInfo, alternatives, []);
          
          expect(response.localAlternative).toBe(alternatives[0]);
        }
      ),
      { numRuns: 50 }
    );
  });

  test('Property 6b: Fallback message consistency', () => {
    const verdict: Verdict = {
      category: 'Tourist Trap',
      emoji: '❌',
      reasoning: 'Test reasoning'
    };

    fc.assert(
      fc.property(
        fc.option(fc.record({
          name: fc.string({ minLength: 1, maxLength: 30 }),
          category: fc.constantFrom('tourist_trap'),
          description: fc.string({ minLength: 10, maxLength: 100 }),
          culturalTips: fc.array(fc.string(), { maxLength: 3 })
          // Note: no localAlternative property
        })),
        (placeInfo: Omit<PlaceInfo, 'localAlternative'> | null) => {
          // Property: When no alternatives available, should use consistent fallback
          const response = formatter.formatResponse(verdict, placeInfo as PlaceInfo, [], []);
          
          expect(response.localAlternative).toBe('No local alternative defined in product.md.');
        }
      ),
      { numRuns: 30 }
    );
  });

  test('Property 6c: Non-tourist-trap alternative handling', () => {
    fc.assert(
      fc.property(
        fc.constantFrom('Mixed (Tourists + Locals)', 'Local Favorite', 'Local Context Unknown'),
        fc.constantFrom('⚠️', '✅'),
        fc.array(fc.string({ minLength: 5, maxLength: 50 }), { maxLength: 3 }),
        (category: string, emoji: string, alternatives: string[]) => {
          const verdict: Verdict = {
            category,
            emoji,
            reasoning: 'Test reasoning'
          };

          // Property: Non-tourist-trap places may have alternatives but it's optional
          const response = formatter.formatResponse(verdict, null, alternatives, []);
          
          if (alternatives.length > 0) {
            expect(response.localAlternative).toBe(alternatives[0]);
          } else {
            expect(response.localAlternative).toBe('No local alternative defined in product.md.');
          }
        }
      ),
      { numRuns: 50 }
    );
  });

  test('Property 6d: Alternative content validation', () => {
    fc.assert(
      fc.property(
        fc.array(fc.string({ minLength: 1, maxLength: 100 }).filter(s => s.trim().length > 0), { minLength: 1, maxLength: 3 }),
        (alternatives: string[]) => {
          const verdict: Verdict = {
            category: 'Tourist Trap',
            emoji: '❌',
            reasoning: 'Test reasoning'
          };

          // Property: Alternative should be a valid, non-empty string
          const response = formatter.formatResponse(verdict, null, alternatives, []);
          
          expect(typeof response.localAlternative).toBe('string');
          expect(response.localAlternative.trim().length).toBeGreaterThan(0);
          expect(response.localAlternative).toBe(alternatives[0]);
        }
      ),
      { numRuns: 40 }
    );
  });

  test('Property 6e: Multiple alternatives handling', () => {
    const verdict: Verdict = {
      category: 'Tourist Trap',
      emoji: '❌',
      reasoning: 'Test reasoning'
    };

    const multipleAlternatives = ['First alternative', 'Second alternative', 'Third alternative'];
    
    // Property: Should only use first alternative even when multiple provided
    const response = formatter.formatResponse(verdict, null, multipleAlternatives, []);
    
    expect(response.localAlternative).toBe('First alternative');
    expect(response.localAlternative).not.toContain('Second alternative');
    expect(response.localAlternative).not.toContain('Third alternative');
  });
});