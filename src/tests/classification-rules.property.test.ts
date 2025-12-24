import * as fc from 'fast-check';
import { ClassificationEngine } from '../components/ClassificationEngine';
import { PlaceInfo } from '../types/interfaces';

// **Feature: tourist-local-reality-checker, Property 5: Classification rule consistency**
// **Validates: Requirements 2.1, 2.2, 2.3**

describe('Classification Rules Property Tests', () => {
  const engine = new ClassificationEngine();

  test('Property 5: Classification rule consistency', () => {
    fc.assert(
      fc.property(
        fc.record({
          name: fc.string({ minLength: 1, maxLength: 50 }),
          category: fc.constantFrom('tourist_trap', 'mixed', 'local_favorite'),
          description: fc.string({ minLength: 20, maxLength: 300 }),
          culturalTips: fc.array(fc.string({ minLength: 10, maxLength: 100 }), { maxLength: 5 })
        }),
        (basePlaceInfo: Omit<PlaceInfo, 'bestTime' | 'worstTime' | 'localAlternative' | 'pricingNotes'>) => {
          const placeInfo: PlaceInfo = {
            ...basePlaceInfo,
            bestTime: undefined,
            worstTime: undefined,
            localAlternative: undefined,
            pricingNotes: undefined
          };

          // Property: Classification should correctly apply rules from knowledge database
          const classification = engine.classifyPlace(placeInfo);
          
          // Property: Classification should match the category defined in knowledge database
          expect(classification.category).toBe(placeInfo.category);
          
          // Property: Reasoning should reflect the characteristics of the assigned category
          const reasoning = classification.reasoning.toLowerCase();
          
          switch (placeInfo.category) {
            case 'tourist_trap':
              // Should apply tourist trap rules (high crowds + inflated pricing)
              if (placeInfo.description.toLowerCase().includes('crowd') || 
                  placeInfo.description.toLowerCase().includes('inflated') ||
                  placeInfo.description.toLowerCase().includes('tourist')) {
                expect(reasoning).toMatch(/crowd|inflated|tourist|avoid|rarely/);
              }
              break;
              
            case 'mixed':
              // Should apply mixed rules (locals visit at specific times)
              if (placeInfo.description.toLowerCase().includes('occasionally') ||
                  placeInfo.description.toLowerCase().includes('specific') ||
                  placeInfo.description.toLowerCase().includes('holiday')) {
                expect(reasoning).toMatch(/occasionally|specific|holiday|mixed|time/);
              }
              break;
              
            case 'local_favorite':
              // Should apply local favorite rules (regular local usage + normal pricing)
              if (placeInfo.description.toLowerCase().includes('locals') ||
                  placeInfo.description.toLowerCase().includes('popular') ||
                  placeInfo.description.toLowerCase().includes('quiet')) {
                expect(reasoning).toMatch(/locals|popular|quiet|peaceful|normal|regular/);
              }
              break;
          }
          
          // Property: Confidence should reflect the quality of available information
          expect(classification.confidence).toBeGreaterThan(0);
          if (placeInfo.description.length > 50) {
            expect(classification.confidence).toBeGreaterThan(0.5);
          }
        }
      ),
      { numRuns: 100 }
    );
  });

  test('Property 5a: Tourist trap rule application', () => {
    fc.assert(
      fc.property(
        fc.record({
          crowdIndicators: fc.constantFrom('crowded', 'high crowds', 'extremely crowded', 'packed'),
          pricingIndicators: fc.constantFrom('inflated pricing', 'high entry fees', 'overpriced', 'expensive'),
          localAvoidance: fc.constantFrom('locals avoid', 'locals rarely visit', 'tourists only')
        }),
        (indicators) => {
          const description = `This place has ${indicators.crowdIndicators} and ${indicators.pricingIndicators}. ${indicators.localAvoidance}.`;
          
          const placeInfo: PlaceInfo = {
            name: 'Test Tourist Trap',
            category: 'tourist_trap',
            description,
            culturalTips: []
          };
          
          // Property: Should correctly identify tourist trap characteristics
          const classification = engine.classifyPlace(placeInfo);
          expect(classification.category).toBe('tourist_trap');
          
          const reasoning = classification.reasoning.toLowerCase();
          // Should mention crowd or pricing issues
          expect(reasoning).toMatch(/crowd|inflated|avoid|rarely|tourist/);
        }
      ),
      { numRuns: 30 }
    );
  });

  test('Property 5b: Mixed category rule application', () => {
    fc.assert(
      fc.property(
        fc.record({
          localUsage: fc.constantFrom('locals visit occasionally', 'locals prefer specific times', 'mixed usage'),
          timing: fc.constantFrom('crowded on holidays', 'best before 10 AM', 'avoid weekends'),
          accessibility: fc.constantFrom('high historical value', 'cultural significance', 'educational value')
        }),
        (indicators) => {
          const description = `${indicators.localUsage}. ${indicators.timing}. Has ${indicators.accessibility}.`;
          
          const placeInfo: PlaceInfo = {
            name: 'Test Mixed Place',
            category: 'mixed',
            description,
            culturalTips: []
          };
          
          // Property: Should correctly identify mixed characteristics
          const classification = engine.classifyPlace(placeInfo);
          expect(classification.category).toBe('mixed');
          
          const reasoning = classification.reasoning.toLowerCase();
          // Should mention occasional usage or timing considerations
          expect(reasoning).toMatch(/occasionally|specific|holiday|mixed|time/);
        }
      ),
      { numRuns: 30 }
    );
  });

  test('Property 5c: Local favorite rule application', () => {
    fc.assert(
      fc.property(
        fc.record({
          localPopularity: fc.constantFrom('popular with locals', 'locals love this place', 'regular local usage'),
          pricing: fc.constantFrom('normal pricing', 'affordable', 'reasonable prices'),
          atmosphere: fc.constantFrom('quiet and peaceful', 'calm environment', 'rarely crowded')
        }),
        (indicators) => {
          const description = `${indicators.localPopularity}. Features ${indicators.pricing} and ${indicators.atmosphere}.`;
          
          const placeInfo: PlaceInfo = {
            name: 'Test Local Favorite',
            category: 'local_favorite',
            description,
            culturalTips: []
          };
          
          // Property: Should correctly identify local favorite characteristics
          const classification = engine.classifyPlace(placeInfo);
          expect(classification.category).toBe('local_favorite');
          
          const reasoning = classification.reasoning.toLowerCase();
          // Should mention local popularity or peaceful atmosphere
          expect(reasoning).toMatch(/locals|popular|quiet|peaceful|normal|regular/);
        }
      ),
      { numRuns: 30 }
    );
  });

  test('Property 5d: Rule consistency across similar inputs', () => {
    fc.assert(
      fc.property(
        fc.record({
          baseName: fc.string({ minLength: 5, maxLength: 20 }),
          category: fc.constantFrom('tourist_trap', 'mixed', 'local_favorite'),
          baseDescription: fc.string({ minLength: 30, maxLength: 100 }),
          variation: fc.constantFrom('', ' (morning)', ' (evening)', ' area', ' complex')
        }),
        (config) => {
          const placeInfo1: PlaceInfo = {
            name: config.baseName + config.variation,
            category: config.category as 'tourist_trap' | 'mixed' | 'local_favorite',
            description: config.baseDescription,
            culturalTips: []
          };
          
          const placeInfo2: PlaceInfo = {
            name: config.baseName + config.variation,
            category: config.category as 'tourist_trap' | 'mixed' | 'local_favorite',
            description: config.baseDescription + ' Additional context.',
            culturalTips: ['Some cultural tip']
          };
          
          // Property: Similar places should get consistent classifications
          const classification1 = engine.classifyPlace(placeInfo1);
          const classification2 = engine.classifyPlace(placeInfo2);
          
          expect(classification1.category).toBe(classification2.category);
          expect(classification1.category).toBe(config.category);
          expect(classification2.category).toBe(config.category);
        }
      ),
      { numRuns: 50 }
    );
  });

  test('Property 5e: Rule application with edge cases', () => {
    const edgeCases = [
      {
        name: 'Minimal Info Place',
        category: 'mixed' as const,
        description: 'A place.',
        culturalTips: []
      },
      {
        name: 'Contradictory Place',
        category: 'tourist_trap' as const,
        description: 'Popular with tourists but locals also visit occasionally with high prices.',
        culturalTips: []
      },
      {
        name: 'Detailed Place',
        category: 'local_favorite' as const,
        description: 'This wonderful place is beloved by locals for its authentic atmosphere, reasonable prices, peaceful environment, and regular usage by the community.',
        culturalTips: ['Tip 1', 'Tip 2', 'Tip 3']
      }
    ];

    edgeCases.forEach(placeInfo => {
      // Property: Should handle edge cases consistently
      const classification = engine.classifyPlace(placeInfo);
      
      expect(classification.category).toBe(placeInfo.category);
      expect(classification.reasoning).toBeTruthy();
      expect(classification.confidence).toBeGreaterThanOrEqual(0);
      expect(classification.confidence).toBeLessThanOrEqual(1);
      
      // Property: Should generate appropriate verdict
      const verdict = engine.generateVerdict(classification);
      expect(verdict.category).toBeTruthy();
      expect(verdict.emoji).toBeTruthy();
      expect(verdict.reasoning).toBeTruthy();
    });
  });
});