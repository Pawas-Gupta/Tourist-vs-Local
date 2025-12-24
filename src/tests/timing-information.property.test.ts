import * as fc from 'fast-check';
import { ResponseFormatter } from '../components/ResponseFormatter';
import { Verdict, PlaceInfo } from '../types/interfaces';

// **Feature: tourist-local-reality-checker, Property 7: Timing information handling**
// **Validates: Requirements 4.1, 4.2, 4.5**

describe('Timing Information Property Tests', () => {
  const formatter = new ResponseFormatter();

  test('Property 7: Timing information handling', () => {
    fc.assert(
      fc.property(
        fc.record({
          category: fc.constantFrom('Tourist Trap', 'Mixed (Tourists + Locals)', 'Local Favorite', 'Local Context Unknown'),
          emoji: fc.constantFrom('❌', '⚠️', '✅'),
          reasoning: fc.string({ minLength: 10, maxLength: 200 })
        }),
        fc.option(fc.record({
          name: fc.string({ minLength: 1, maxLength: 50 }),
          category: fc.constantFrom('tourist_trap', 'mixed', 'local_favorite'),
          description: fc.string({ minLength: 10, maxLength: 200 }),
          bestTime: fc.option(fc.string({ minLength: 5, maxLength: 100 })),
          culturalTips: fc.array(fc.string({ minLength: 5, maxLength: 100 }), { maxLength: 5 })
        })),
        (verdict: Verdict, placeInfo: PlaceInfo | null) => {
          // Property: When timing information exists, it should be included; otherwise fallback message
          const response = formatter.formatResponse(verdict, placeInfo, [], []);
          
          // Property: Best time to visit should never be empty
          expect(response.bestTimeToVisit).toBeTruthy();
          expect(response.bestTimeToVisit.length).toBeGreaterThan(0);
          
          // Property: Should either provide timing info or standard fallback
          if (placeInfo?.bestTime) {
            expect(response.bestTimeToVisit).toBe(placeInfo.bestTime);
          } else {
            // Should either extract from description or use fallback
            const hasTimingInDescription = placeInfo?.description && (
              placeInfo.description.toLowerCase().includes('sunrise') ||
              placeInfo.description.toLowerCase().includes('sunset') ||
              placeInfo.description.toLowerCase().includes('morning') ||
              placeInfo.description.toLowerCase().includes('evening') ||
              placeInfo.description.toLowerCase().includes('before 10')
            );
            
            if (!hasTimingInDescription) {
              expect(response.bestTimeToVisit).toBe('Local timing information not available.');
            }
          }
        }
      ),
      { numRuns: 100 }
    );
  });

  test('Property 7a: Timing extraction from descriptions', () => {
    fc.assert(
      fc.property(
        fc.record({
          timingKeyword: fc.constantFrom('sunrise', 'sunset', 'early morning', 'evening', 'before 10', 'morning'),
          contextText: fc.string({ minLength: 10, maxLength: 100 })
        }),
        (config) => {
          const verdict: Verdict = {
            category: 'Local Favorite',
            emoji: '✅',
            reasoning: 'Test reasoning'
          };

          const description = `${config.contextText} ${config.timingKeyword} ${config.contextText}`;
          const placeInfo: PlaceInfo = {
            name: 'Test Place',
            category: 'local_favorite',
            description,
            culturalTips: []
          };

          // Property: Should extract timing information from description
          const response = formatter.formatResponse(verdict, placeInfo, [], []);
          
          expect(response.bestTimeToVisit).not.toBe('Local timing information not available.');
          
          // Property: Extracted timing should relate to the keyword
          const timing = response.bestTimeToVisit.toLowerCase();
          switch (config.timingKeyword) {
            case 'sunrise':
            case 'early morning':
              expect(timing).toMatch(/sunrise|morning/);
              break;
            case 'sunset':
            case 'evening':
              expect(timing).toMatch(/sunset|evening/);
              break;
            case 'before 10':
            case 'morning':
              expect(timing).toMatch(/morning|10/);
              break;
          }
        }
      ),
      { numRuns: 50 }
    );
  });

  test('Property 7b: Fallback message consistency', () => {
    fc.assert(
      fc.property(
        fc.record({
          category: fc.constantFrom('Tourist Trap', 'Mixed (Tourists + Locals)', 'Local Favorite'),
          emoji: fc.constantFrom('❌', '⚠️', '✅'),
          reasoning: fc.string({ minLength: 10, maxLength: 100 })
        }),
        fc.option(fc.record({
          name: fc.string({ minLength: 1, maxLength: 30 }),
          category: fc.constantFrom('tourist_trap', 'mixed', 'local_favorite'),
          description: fc.string({ minLength: 10, maxLength: 100 }).filter(desc => 
            !desc.toLowerCase().includes('sunrise') &&
            !desc.toLowerCase().includes('sunset') &&
            !desc.toLowerCase().includes('morning') &&
            !desc.toLowerCase().includes('evening') &&
            !desc.toLowerCase().includes('before 10')
          ),
          culturalTips: fc.array(fc.string(), { maxLength: 3 })
          // Note: no bestTime property
        })),
        (verdict: Verdict, placeInfo: Omit<PlaceInfo, 'bestTime'> | null) => {
          // Property: When no timing information available, should use consistent fallback
          const response = formatter.formatResponse(verdict, placeInfo as PlaceInfo, [], []);
          
          expect(response.bestTimeToVisit).toBe('Local timing information not available.');
        }
      ),
      { numRuns: 30 }
    );
  });

  test('Property 7c: Timing information prioritization', () => {
    fc.assert(
      fc.property(
        fc.string({ minLength: 10, maxLength: 50 }),
        fc.string({ minLength: 20, maxLength: 100 }),
        (bestTime: string, description: string) => {
          const verdict: Verdict = {
            category: 'Local Favorite',
            emoji: '✅',
            reasoning: 'Test reasoning'
          };

          const placeInfo: PlaceInfo = {
            name: 'Test Place',
            category: 'local_favorite',
            description: `${description} sunrise is beautiful here`,
            bestTime,
            culturalTips: []
          };

          // Property: bestTime should take priority over description analysis
          const response = formatter.formatResponse(verdict, placeInfo, [], []);
          
          expect(response.bestTimeToVisit).toBe(bestTime);
        }
      ),
      { numRuns: 40 }
    );
  });

  test('Property 7d: Timing format consistency', () => {
    const timingExamples = [
      'Early morning',
      'Sunrise only',
      'Evening/Sunset',
      'Before 10:00 AM',
      'Avoid afternoons',
      'Morning (before 10 AM)'
    ];

    timingExamples.forEach(timing => {
      const verdict: Verdict = {
        category: 'Local Favorite',
        emoji: '✅',
        reasoning: 'Test reasoning'
      };

      const placeInfo: PlaceInfo = {
        name: 'Test Place',
        category: 'local_favorite',
        description: 'Test description',
        bestTime: timing,
        culturalTips: []
      };

      // Property: Timing information should be formatted consistently
      const response = formatter.formatResponse(verdict, placeInfo, [], []);
      
      expect(response.bestTimeToVisit).toBe(timing);
      expect(typeof response.bestTimeToVisit).toBe('string');
      expect(response.bestTimeToVisit.length).toBeGreaterThan(0);
    });
  });

  test('Property 7e: Null place info timing handling', () => {
    fc.assert(
      fc.property(
        fc.record({
          category: fc.constantFrom('Tourist Trap', 'Mixed (Tourists + Locals)', 'Local Favorite', 'Local Context Unknown'),
          emoji: fc.constantFrom('❌', '⚠️', '✅'),
          reasoning: fc.string({ minLength: 10, maxLength: 100 })
        }),
        (verdict: Verdict) => {
          // Property: When place info is null, should always use fallback message
          const response = formatter.formatResponse(verdict, null, [], []);
          
          expect(response.bestTimeToVisit).toBe('Local timing information not available.');
        }
      ),
      { numRuns: 30 }
    );
  });

  test('Property 7f: Timing section formatting in full response', () => {
    fc.assert(
      fc.property(
        fc.record({
          category: fc.constantFrom('Tourist Trap', 'Mixed (Tourists + Locals)', 'Local Favorite'),
          emoji: fc.constantFrom('❌', '⚠️', '✅'),
          reasoning: fc.string({ minLength: 10, maxLength: 100 })
        }),
        fc.option(fc.string({ minLength: 5, maxLength: 50 })),
        (verdict: Verdict, bestTime: string | null) => {
          const placeInfo: PlaceInfo | null = bestTime ? {
            name: 'Test Place',
            category: 'local_favorite',
            description: 'Test description',
            bestTime,
            culturalTips: []
          } : null;

          // Property: Full response should format timing in correct section with header
          const fullResponse = formatter.formatFullResponse(verdict, placeInfo, [], []);
          
          expect(fullResponse).toContain('### Best Time to Visit');
          
          const expectedTiming = bestTime || 'Local timing information not available.';
          expect(fullResponse).toContain(expectedTiming);
          
          // Property: Timing should appear after the header
          const headerIndex = fullResponse.indexOf('### Best Time to Visit');
          const timingIndex = fullResponse.indexOf(expectedTiming);
          expect(timingIndex).toBeGreaterThan(headerIndex);
        }
      ),
      { numRuns: 50 }
    );
  });
});