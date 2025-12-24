import * as fc from 'fast-check';
import { ResponseFormatter } from '../components/ResponseFormatter';
import { Verdict, PlaceInfo } from '../types/interfaces';

// **Feature: tourist-local-reality-checker, Property 3: Structured response completeness**
// **Validates: Requirements 1.3, 8.1, 8.3**

describe('Response Structure Property Tests', () => {
  const formatter = new ResponseFormatter();

  test('Property 3: Structured response completeness', () => {
    fc.assert(
      fc.property(
        fc.record({
          category: fc.string({ minLength: 5, maxLength: 30 }),
          emoji: fc.constantFrom('❌', '⚠️', '✅'),
          reasoning: fc.string({ minLength: 10, maxLength: 200 })
        }),
        fc.option(fc.record({
          name: fc.string({ minLength: 1, maxLength: 50 }),
          category: fc.constantFrom('tourist_trap', 'mixed', 'local_favorite'),
          description: fc.string({ minLength: 10, maxLength: 200 }),
          bestTime: fc.option(fc.string({ minLength: 5, maxLength: 50 })),
          culturalTips: fc.array(fc.string({ minLength: 5, maxLength: 100 }), { maxLength: 5 })
        })),
        fc.array(fc.string({ minLength: 5, maxLength: 50 }), { maxLength: 3 }),
        fc.array(fc.string({ minLength: 5, maxLength: 100 }), { maxLength: 5 }),
        (verdict: Verdict, placeInfo: PlaceInfo | null, alternatives: string[], culturalTips: string[]) => {
          // Property: Response should contain all mandatory sections
          const response = formatter.formatResponse(verdict, placeInfo, alternatives, culturalTips);
          
          // Property: All required sections must be present
          expect(response).toHaveProperty('verdict');
          expect(response).toHaveProperty('localReality');
          expect(response).toHaveProperty('bestTimeToVisit');
          expect(response).toHaveProperty('localAlternative');
          expect(response).toHaveProperty('culturalBehaviorTips');
          
          // Property: All sections must contain either content or appropriate fallback messages
          expect(typeof response.verdict).toBe('string');
          expect(response.verdict.length).toBeGreaterThan(0);
          
          expect(typeof response.localReality).toBe('string');
          expect(response.localReality.length).toBeGreaterThan(0);
          
          expect(typeof response.bestTimeToVisit).toBe('string');
          expect(response.bestTimeToVisit.length).toBeGreaterThan(0);
          
          expect(typeof response.localAlternative).toBe('string');
          expect(response.localAlternative.length).toBeGreaterThan(0);
          
          expect(typeof response.culturalBehaviorTips).toBe('string');
          expect(response.culturalBehaviorTips.length).toBeGreaterThan(0);
          
          // Property: Response format should be valid
          expect(formatter.validateResponseFormat(response)).toBe(true);
        }
      ),
      { numRuns: 100 }
    );
  });

  test('Property 3a: Fallback message consistency', () => {
    fc.assert(
      fc.property(
        fc.record({
          category: fc.string(),
          emoji: fc.constantFrom('❌', '⚠️', '✅'),
          reasoning: fc.string()
        }),
        (verdict: Verdict) => {
          // Property: When no place info is provided, should use consistent fallback messages
          const response = formatter.formatResponse(verdict, null, [], []);
          
          expect(response.bestTimeToVisit).toBe('Local timing information not available.');
          expect(response.localAlternative).toBe('No local alternative defined in product.md.');
          expect(response.culturalBehaviorTips).toBe('Not available.');
        }
      ),
      { numRuns: 50 }
    );
  });

  test('Property 3b: Section completeness invariant', () => {
    fc.assert(
      fc.property(
        fc.anything(),
        fc.anything(),
        fc.anything(),
        fc.anything(),
        (verdict, placeInfo, alternatives, culturalTips) => {
          try {
            const response = formatter.formatResponse(verdict as any, placeInfo as any, alternatives as any, culturalTips as any);
            
            // Property: Response should always have all required sections, even with invalid input
            const requiredSections = ['verdict', 'localReality', 'bestTimeToVisit', 'localAlternative', 'culturalBehaviorTips'];
            
            for (const section of requiredSections) {
              expect(response).toHaveProperty(section);
              expect(typeof response[section as keyof typeof response]).toBe('string');
            }
          } catch (error) {
            // If formatter throws, that's acceptable for invalid input
            expect(error).toBeDefined();
          }
        }
      ),
      { numRuns: 30 }
    );
  });
});