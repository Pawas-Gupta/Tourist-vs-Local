import * as fc from 'fast-check';
import { ClassificationEngine } from '../components/ClassificationEngine';
import { PlaceInfo, Classification } from '../types/interfaces';

// **Feature: tourist-local-reality-checker, Property 2: Single category classification**
// **Validates: Requirements 1.2, 2.4**

describe('Classification Consistency Property Tests', () => {
  const engine = new ClassificationEngine();

  test('Property 2: Single category classification', () => {
    fc.assert(
      fc.property(
        fc.record({
          name: fc.string({ minLength: 1, maxLength: 50 }),
          category: fc.constantFrom('tourist_trap', 'mixed', 'local_favorite'),
          description: fc.string({ minLength: 10, maxLength: 200 }),
          bestTime: fc.option(fc.string({ minLength: 5, maxLength: 50 })),
          worstTime: fc.option(fc.string({ minLength: 5, maxLength: 50 })),
          localAlternative: fc.option(fc.string({ minLength: 5, maxLength: 50 })),
          culturalTips: fc.array(fc.string({ minLength: 5, maxLength: 100 }), { maxLength: 5 }),
          pricingNotes: fc.option(fc.string({ minLength: 5, maxLength: 100 }))
        }),
        (placeInfo: PlaceInfo) => {
          // Property: Classification should always assign exactly one category
          const classification = engine.classifyPlace(placeInfo);
          
          expect(classification).toBeDefined();
          expect(classification.category).toBeDefined();
          
          // Property: Category should be exactly one of the valid types
          expect(['tourist_trap', 'mixed', 'local_favorite', 'unknown']).toContain(classification.category);
          
          // Property: Should never return multiple categories or undefined category
          expect(typeof classification.category).toBe('string');
          expect(classification.category.length).toBeGreaterThan(0);
          
          // Property: Classification should be deterministic - same input produces same output
          const classification2 = engine.classifyPlace(placeInfo);
          expect(classification.category).toBe(classification2.category);
          expect(classification.reasoning).toBe(classification2.reasoning);
          
          // Property: Confidence should be a valid number between 0 and 1
          expect(typeof classification.confidence).toBe('number');
          expect(classification.confidence).toBeGreaterThanOrEqual(0);
          expect(classification.confidence).toBeLessThanOrEqual(1);
        }
      ),
      { numRuns: 100 }
    );
  });

  test('Property 2a: Verdict generation consistency', () => {
    fc.assert(
      fc.property(
        fc.record({
          category: fc.constantFrom('tourist_trap', 'mixed', 'local_favorite', 'unknown'),
          reasoning: fc.string({ minLength: 10, maxLength: 200 }),
          confidence: fc.float({ min: 0, max: 1 })
        }),
        (classification: Classification) => {
          // Property: Verdict should always have exactly one category with appropriate emoji
          const verdict = engine.generateVerdict(classification);
          
          expect(verdict).toBeDefined();
          expect(verdict.category).toBeDefined();
          expect(verdict.emoji).toBeDefined();
          expect(verdict.reasoning).toBeDefined();
          
          // Property: Each category should map to exactly one emoji
          const expectedMappings = {
            'tourist_trap': { emoji: '❌', categoryText: 'Tourist Trap' },
            'mixed': { emoji: '⚠️', categoryText: 'Mixed (Tourists + Locals)' },
            'local_favorite': { emoji: '✅', categoryText: 'Local Favorite' },
            'unknown': { emoji: '⚠️', categoryText: 'Local Context Unknown' }
          };
          
          if (classification.category in expectedMappings) {
            const expected = expectedMappings[classification.category as keyof typeof expectedMappings];
            expect(verdict.emoji).toBe(expected.emoji);
            expect(verdict.category).toBe(expected.categoryText);
          }
          
          // Property: Verdict should be deterministic
          const verdict2 = engine.generateVerdict(classification);
          expect(verdict.category).toBe(verdict2.category);
          expect(verdict.emoji).toBe(verdict2.emoji);
        }
      ),
      { numRuns: 50 }
    );
  });

  test('Property 2b: No ambiguous classifications', () => {
    fc.assert(
      fc.property(
        fc.record({
          name: fc.string({ minLength: 1, maxLength: 30 }),
          category: fc.constantFrom('tourist_trap', 'mixed', 'local_favorite'),
          description: fc.string({ minLength: 1, maxLength: 100 }),
          culturalTips: fc.array(fc.string(), { maxLength: 3 })
        }),
        (placeInfo: PlaceInfo) => {
          // Property: Classification should never be ambiguous or return multiple categories
          const classification = engine.classifyPlace(placeInfo);
          
          // Should not contain multiple category indicators
          expect(classification.category).not.toContain(',');
          expect(classification.category).not.toContain('and');
          expect(classification.category).not.toContain('or');
          
          // Should be a single, well-defined category
          const validCategories = ['tourist_trap', 'mixed', 'local_favorite', 'unknown'];
          expect(validCategories).toContain(classification.category);
          
          // Reasoning should not contradict the category
          const reasoning = classification.reasoning.toLowerCase();
          if (classification.category === 'tourist_trap') {
            // Should not contain positive local indicators
            expect(reasoning).not.toMatch(/popular with locals|local favorite|authentic/);
          } else if (classification.category === 'local_favorite') {
            // Should not contain tourist trap indicators
            expect(reasoning).not.toMatch(/tourist trap|inflated pricing|avoid/);
          }
        }
      ),
      { numRuns: 75 }
    );
  });

  test('Property 2c: Null and invalid input handling', () => {
    // Property: Should handle null/undefined inputs gracefully with single unknown category
    const nullClassification = engine.classifyPlace(null as any);
    expect(nullClassification.category).toBe('unknown');
    expect(nullClassification.reasoning).toBeTruthy();
    expect(nullClassification.confidence).toBe(0);
    
    const undefinedClassification = engine.classifyPlace(undefined as any);
    expect(undefinedClassification.category).toBe('unknown');
    
    // Property: Should handle empty place info
    const emptyPlaceInfo: PlaceInfo = {
      name: '',
      category: 'mixed',
      description: '',
      culturalTips: []
    };
    
    const emptyClassification = engine.classifyPlace(emptyPlaceInfo);
    expect(['tourist_trap', 'mixed', 'local_favorite', 'unknown']).toContain(emptyClassification.category);
  });

  test('Property 2d: Classification rule consistency', () => {
    fc.assert(
      fc.property(
        fc.record({
          crowdLevel: fc.constantFrom('low', 'medium', 'high'),
          localUsage: fc.constantFrom('rare', 'occasional', 'regular'),
          pricingInflated: fc.boolean()
        }),
        (characteristics: { crowdLevel: 'low' | 'medium' | 'high'; localUsage: 'rare' | 'occasional' | 'regular'; pricingInflated: boolean }) => {
          // Property: Classification rules should be consistent and deterministic
          const result1 = engine.testClassificationRules(characteristics);
          const result2 = engine.testClassificationRules(characteristics);
          
          expect(result1).toBe(result2);
          expect(['tourist_trap', 'mixed', 'local_favorite']).toContain(result1);
          
          // Property: Specific rule combinations should produce expected results
          if (characteristics.crowdLevel === 'high' && 
              characteristics.pricingInflated && 
              characteristics.localUsage === 'rare') {
            expect(result1).toBe('tourist_trap');
          }
          
          if (characteristics.localUsage === 'regular' && 
              !characteristics.pricingInflated && 
              characteristics.crowdLevel === 'low') {
            expect(result1).toBe('local_favorite');
          }
        }
      ),
      { numRuns: 50 }
    );
  });
});