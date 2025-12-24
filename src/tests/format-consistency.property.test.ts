import * as fc from 'fast-check';
import { ResponseFormatter } from '../components/ResponseFormatter';
import { Verdict, PlaceInfo } from '../types/interfaces';

// **Feature: tourist-local-reality-checker, Property 9: Response format consistency**
// **Validates: Requirements 1.5, 8.1, 8.2, 8.4**

describe('Format Consistency Property Tests', () => {
  const formatter = new ResponseFormatter();

  test('Property 9: Response format consistency', () => {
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
          bestTime: fc.option(fc.string({ minLength: 5, maxLength: 50 })),
          culturalTips: fc.array(fc.string({ minLength: 5, maxLength: 100 }), { maxLength: 5 })
        })),
        fc.array(fc.string({ minLength: 5, maxLength: 50 }), { maxLength: 3 }),
        fc.array(fc.string({ minLength: 5, maxLength: 100 }), { maxLength: 5 }),
        (verdict: Verdict, placeInfo: PlaceInfo | null, alternatives: string[], culturalTips: string[]) => {
          // Property: Response format should use mandatory structure with correct section headers
          const response = formatter.formatResponse(verdict, placeInfo, alternatives, culturalTips);
          
          // Property: Verdict should contain exactly one classification with appropriate emoji
          expect(response.verdict).toContain(verdict.emoji);
          expect(response.verdict).toContain(verdict.category);
          
          // Property: All sections should be present and non-empty
          expect(response.verdict.length).toBeGreaterThan(0);
          expect(response.localReality.length).toBeGreaterThan(0);
          expect(response.bestTimeToVisit.length).toBeGreaterThan(0);
          expect(response.localAlternative.length).toBeGreaterThan(0);
          expect(response.culturalBehaviorTips.length).toBeGreaterThan(0);
          
          // Property: Format validation should pass
          expect(formatter.validateResponseFormat(response)).toBe(true);
          
          // Property: Full response should have consistent section headers
          const fullResponse = formatter.formatFullResponse(verdict, placeInfo, alternatives, culturalTips);
          expect(fullResponse).toContain('### Verdict');
          expect(fullResponse).toContain('### Local Reality');
          expect(fullResponse).toContain('### Best Time to Visit');
          expect(fullResponse).toContain('### Local Alternative');
          expect(fullResponse).toContain('### Cultural & Behavior Tips');
        }
      ),
      { numRuns: 100 }
    );
  });

  test('Property 9a: Emoji placement consistency', () => {
    fc.assert(
      fc.property(
        fc.constantFrom('Tourist Trap', 'Mixed (Tourists + Locals)', 'Local Favorite', 'Local Context Unknown'),
        fc.constantFrom('❌', '⚠️', '✅'),
        fc.string({ minLength: 10, maxLength: 100 }),
        (category: string, emoji: string, reasoning: string) => {
          const verdict: Verdict = { category, emoji, reasoning };
          
          // Property: Emojis should only appear in verdict line
          const response = formatter.formatResponse(verdict, null, [], []);
          
          // Verdict should contain emoji
          expect(response.verdict).toContain(emoji);
          
          // Other sections should not contain emojis (except fallback messages)
          const emojiPattern = /[❌⚠️✅]/;
          expect(emojiPattern.test(response.localReality)).toBe(false);
          expect(emojiPattern.test(response.bestTimeToVisit)).toBe(false);
          expect(emojiPattern.test(response.culturalBehaviorTips)).toBe(false);
        }
      ),
      { numRuns: 50 }
    );
  });

  test('Property 9b: Section header consistency', () => {
    const testCases = [
      { category: 'Tourist Trap', emoji: '❌', reasoning: 'Test reasoning' },
      { category: 'Mixed (Tourists + Locals)', emoji: '⚠️', reasoning: 'Test reasoning' },
      { category: 'Local Favorite', emoji: '✅', reasoning: 'Test reasoning' },
      { category: 'Local Context Unknown', emoji: '⚠️', reasoning: 'Test reasoning' }
    ];

    testCases.forEach(verdict => {
      // Property: Section headers should be consistent across all response types
      const fullResponse = formatter.formatFullResponse(verdict, null, [], []);
      
      const expectedHeaders = [
        '### Verdict',
        '### Local Reality', 
        '### Best Time to Visit',
        '### Local Alternative',
        '### Cultural & Behavior Tips'
      ];
      
      expectedHeaders.forEach(header => {
        expect(fullResponse).toContain(header);
      });
      
      // Property: Headers should appear in correct order
      const headerPositions = expectedHeaders.map(header => fullResponse.indexOf(header));
      for (let i = 1; i < headerPositions.length; i++) {
        expect(headerPositions[i]).toBeGreaterThan(headerPositions[i - 1]);
      }
    });
  });

  test('Property 9c: Content organization consistency', () => {
    fc.assert(
      fc.property(
        fc.record({
          category: fc.constantFrom('Tourist Trap', 'Mixed (Tourists + Locals)', 'Local Favorite'),
          emoji: fc.constantFrom('❌', '⚠️', '✅'),
          reasoning: fc.string({ minLength: 20, maxLength: 200 })
        }),
        fc.option(fc.record({
          name: fc.string({ minLength: 1, maxLength: 30 }),
          category: fc.constantFrom('tourist_trap', 'mixed', 'local_favorite'),
          description: fc.string({ minLength: 20, maxLength: 150 }),
          bestTime: fc.option(fc.string({ minLength: 10, maxLength: 50 })),
          culturalTips: fc.array(fc.string({ minLength: 10, maxLength: 80 }), { minLength: 1, maxLength: 3 })
        })),
        (verdict: Verdict, placeInfo: PlaceInfo | null) => {
          // Property: Content should be organized consistently
          const response = formatter.formatResponse(verdict, placeInfo, [], placeInfo?.culturalTips || []);
          
          // Property: Verdict format should be "Category Emoji"
          expect(response.verdict).toBe(`${verdict.category} ${verdict.emoji}`);
          
          // Property: Local Reality should contain the reasoning
          expect(response.localReality).toBe(verdict.reasoning);
          
          // Property: Response should maintain consistent structure
          expect(Object.keys(response)).toEqual([
            'verdict',
            'localReality', 
            'bestTimeToVisit',
            'localAlternative',
            'culturalBehaviorTips'
          ]);
        }
      ),
      { numRuns: 75 }
    );
  });

  test('Property 9d: Fallback message consistency', () => {
    const verdict: Verdict = {
      category: 'Local Context Unknown',
      emoji: '⚠️',
      reasoning: 'Test reasoning'
    };

    // Property: Fallback messages should be consistent across all scenarios
    const response1 = formatter.formatResponse(verdict, null, [], []);
    const response2 = formatter.formatResponse(verdict, null, [], []);
    
    expect(response1.bestTimeToVisit).toBe(response2.bestTimeToVisit);
    expect(response1.localAlternative).toBe(response2.localAlternative);
    expect(response1.culturalBehaviorTips).toBe(response2.culturalBehaviorTips);
    
    // Property: Fallback messages should match expected values
    expect(response1.bestTimeToVisit).toBe('Local timing information not available.');
    expect(response1.localAlternative).toBe('No local alternative defined in product.md.');
    expect(response1.culturalBehaviorTips).toBe('Not available.');
  });

  test('Property 9e: Format validation consistency', () => {
    fc.assert(
      fc.property(
        fc.record({
          category: fc.constantFrom('Tourist Trap', 'Mixed (Tourists + Locals)', 'Local Favorite', 'Local Context Unknown'),
          emoji: fc.constantFrom('❌', '⚠️', '✅'),
          reasoning: fc.string({ minLength: 1, maxLength: 300 })
        }),
        (verdict: Verdict) => {
          // Property: All properly formatted responses should pass validation
          const response = formatter.formatResponse(verdict, null, [], []);
          
          expect(formatter.validateResponseFormat(response)).toBe(true);
          
          // Property: Response should have all required properties
          expect(response).toHaveProperty('verdict');
          expect(response).toHaveProperty('localReality');
          expect(response).toHaveProperty('bestTimeToVisit');
          expect(response).toHaveProperty('localAlternative');
          expect(response).toHaveProperty('culturalBehaviorTips');
          
          // Property: All properties should be non-empty strings
          Object.values(response).forEach(value => {
            expect(typeof value).toBe('string');
            expect(value.length).toBeGreaterThan(0);
          });
        }
      ),
      { numRuns: 50 }
    );
  });
});