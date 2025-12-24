import * as fc from 'fast-check';
import { KnowledgeBase } from '../components/KnowledgeBase';
import * as fs from 'fs';

// **Feature: tourist-local-reality-checker, Property 4: Database-only information sourcing**
// **Validates: Requirements 2.5, 3.5, 5.5, 6.1, 6.3, 6.4**

describe('Knowledge Base Property Tests', () => {
  let knowledgeBase: KnowledgeBase;

  beforeEach(() => {
    knowledgeBase = new KnowledgeBase('product.md');
  });

  test('Property 4: Database-only information sourcing', () => {
    // Create a mock product.md for testing
    const mockProductMd = `
# Tourist vs Local — Reality Checker

## 3. Tourist Traps (Overhyped Places)

### ❌ Test Tourist Trap

- High crowds and inflated pricing
- Locals rarely visit

**Local Reality**
- Best time: Early morning only
- Locals prefer alternative places

## 4. Mixed Places (Tourists + Locals)

### ⚠️ Test Mixed Place

- Locals visit occasionally
- Crowded on holidays

## 5. Local Favorites (Hidden or Ignored by Tourists)

### ✅ Test Local Favorite

- Popular with locals
- Normal pricing
- Regular local usage
`;

    // Write mock file
    fs.writeFileSync('test-product.md', mockProductMd);
    const testKnowledgeBase = new KnowledgeBase('test-product.md');

    fc.assert(
      fc.asyncProperty(
        fc.string({ minLength: 1, maxLength: 50 }),
        async (placeName: string) => {
          try {
            await testKnowledgeBase.loadKnowledgeBase();
            
            const placeInfo = testKnowledgeBase.getPlaceInfo(placeName);
            
            // Property: All information should come from the knowledge base only
            if (placeInfo) {
              // Verify that the place info contains only database-sourced information
              expect(placeInfo).toHaveProperty('name');
              expect(placeInfo).toHaveProperty('category');
              expect(placeInfo).toHaveProperty('description');
              expect(placeInfo).toHaveProperty('culturalTips');
              
              // Property: Category should be one of the defined types from database
              expect(['tourist_trap', 'mixed', 'local_favorite']).toContain(placeInfo.category);
              
              // Property: No external data should be present
              expect(placeInfo).not.toHaveProperty('externalRating');
              expect(placeInfo).not.toHaveProperty('onlineReviews');
              expect(placeInfo).not.toHaveProperty('socialMediaPopularity');
              expect(placeInfo).not.toHaveProperty('googleMapsData');
            }
            
            // Property: All places should come from the loaded database
            const allPlaces = testKnowledgeBase.getAllPlaces();
            for (const place of allPlaces) {
              expect(['tourist_trap', 'mixed', 'local_favorite']).toContain(place.category);
              expect(typeof place.name).toBe('string');
              expect(place.name.length).toBeGreaterThan(0);
            }
          } catch (error) {
            // If database is unavailable, system should handle gracefully
            expect(testKnowledgeBase.isLoaded()).toBe(false);
          }
        }
      ),
      { numRuns: 50 }
    );

    // Cleanup
    if (fs.existsSync('test-product.md')) {
      fs.unlinkSync('test-product.md');
    }
  });

  test('Property 4a: No external data contamination', () => {
    fc.assert(
      fc.property(
        fc.record({
          name: fc.string({ minLength: 1, maxLength: 30 }),
          externalRating: fc.float({ min: 1, max: 5 }),
          onlineReviews: fc.array(fc.string(), { maxLength: 5 }),
          socialMediaMentions: fc.integer({ min: 0, max: 1000 })
        }),
        (externalData) => {
          // Property: System should not incorporate external data even if available
          const placeInfo = knowledgeBase.getPlaceInfo(externalData.name);
          
          if (placeInfo) {
            // Verify no external data properties exist
            expect(placeInfo).not.toHaveProperty('externalRating');
            expect(placeInfo).not.toHaveProperty('onlineReviews');
            expect(placeInfo).not.toHaveProperty('socialMediaMentions');
            expect(placeInfo).not.toHaveProperty('googleRating');
            expect(placeInfo).not.toHaveProperty('tripAdvisorRating');
          }
        }
      ),
      { numRuns: 30 }
    );
  });

  test('Property 4b: Database unavailability handling', () => {
    const invalidKnowledgeBase = new KnowledgeBase('nonexistent-file.md');
    
    fc.assert(
      fc.asyncProperty(
        fc.string(),
        async (query) => {
          try {
            await invalidKnowledgeBase.loadKnowledgeBase();
          } catch (error) {
            // Property: When database is unavailable, system should handle gracefully
            expect(invalidKnowledgeBase.isLoaded()).toBe(false);
            
            // Property: Queries should return null when database unavailable
            const result = invalidKnowledgeBase.getPlaceInfo(query);
            expect(result).toBeNull();
            
            // Property: getAllPlaces should return empty array when database unavailable
            const allPlaces = invalidKnowledgeBase.getAllPlaces();
            expect(allPlaces).toEqual([]);
          }
        }
      ),
      { numRuns: 20 }
    );
  });
});