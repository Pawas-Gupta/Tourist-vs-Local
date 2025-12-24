import { ClassificationEngine } from '../components/ClassificationEngine';
import { PlaceInfo } from '../types/interfaces';

describe('Classification Engine Unit Tests', () => {
  let engine: ClassificationEngine;

  beforeEach(() => {
    engine = new ClassificationEngine();
  });

  describe('Tourist trap classification with known examples', () => {
    test('should classify Taj Mahal (Daytime) as tourist trap', () => {
      const tajMahal: PlaceInfo = {
        name: 'Taj Mahal (Daytime)',
        category: 'tourist_trap',
        description: 'Locals rarely visit during the day. Extremely crowded after 9:00 AM. High entry fees. Experience is mostly photo-focused.',
        bestTime: 'Sunrise only',
        localAlternative: 'Locals prefer river-side views instead',
        culturalTips: ['Best time: Sunrise only', 'Locals prefer river-side views instead']
      };

      const classification = engine.classifyPlace(tajMahal);
      
      expect(classification.category).toBe('tourist_trap');
      expect(classification.reasoning).toContain('crowd');
      expect(classification.confidence).toBeGreaterThan(0.5);
    });

    test('should classify Sadar Bazaar (Evenings) as tourist trap', () => {
      const sadarBazaar: PlaceInfo = {
        name: 'Sadar Bazaar (Evenings)',
        category: 'tourist_trap',
        description: 'Prices inflated for tourists. Aggressive vendors. Food hygiene is unreliable.',
        culturalTips: ['Locals avoid weekends', 'Only specific shops are trusted']
      };

      const classification = engine.classifyPlace(sadarBazaar);
      
      expect(classification.category).toBe('tourist_trap');
      expect(classification.reasoning).toContain('inflated');
    });

    test('should generate correct verdict for tourist trap', () => {
      const classification = {
        category: 'tourist_trap' as const,
        reasoning: 'High crowds and inflated pricing',
        confidence: 0.8
      };

      const verdict = engine.generateVerdict(classification);
      
      expect(verdict.category).toBe('Tourist Trap');
      expect(verdict.emoji).toBe('❌');
      expect(verdict.reasoning).toBe('High crowds and inflated pricing');
    });
  });

  describe('Mixed category classification', () => {
    test('should classify Agra Fort as mixed', () => {
      const agraFort: PlaceInfo = {
        name: 'Agra Fort',
        category: 'mixed',
        description: 'Locals visit occasionally. Crowded on holidays. Best before 10:00 AM.',
        bestTime: 'Before 10:00 AM',
        culturalTips: ['Visit early morning', 'Avoid holidays']
      };

      const classification = engine.classifyPlace(agraFort);
      
      expect(classification.category).toBe('mixed');
      expect(classification.reasoning).toContain('occasionally');
    });

    test('should classify Fatehpur Sikri as mixed', () => {
      const fatehpurSikri: PlaceInfo = {
        name: 'Fatehpur Sikri',
        category: 'mixed',
        description: 'High historical value. Avoid afternoons due to heat. Long walking distances.',
        culturalTips: ['Wear comfortable shoes', 'Carry water']
      };

      const classification = engine.classifyPlace(fatehpurSikri);
      
      expect(classification.category).toBe('mixed');
      expect(classification.reasoning).toBeTruthy();
    });

    test('should generate correct verdict for mixed category', () => {
      const classification = {
        category: 'mixed' as const,
        reasoning: 'Locals visit occasionally',
        confidence: 0.7
      };

      const verdict = engine.generateVerdict(classification);
      
      expect(verdict.category).toBe('Mixed (Tourists + Locals)');
      expect(verdict.emoji).toBe('⚠️');
      expect(verdict.reasoning).toBe('Locals visit occasionally');
    });
  });

  describe('Local favorite classification', () => {
    test('should classify Soami Bagh as local favorite', () => {
      const soamiBagh: PlaceInfo = {
        name: 'Soami Bagh (Daytime)',
        category: 'local_favorite',
        description: 'Quiet and peaceful. Mostly locals. Rarely crowded.',
        culturalTips: ['Peaceful environment', 'Good for meditation']
      };

      const classification = engine.classifyPlace(soamiBagh);
      
      expect(classification.category).toBe('local_favorite');
      expect(classification.reasoning).toContain('quiet');
    });

    test('should classify Mehtab Bagh (Sunset) as local favorite', () => {
      const mehtabBagh: PlaceInfo = {
        name: 'Mehtab Bagh (Sunset Only)',
        category: 'local_favorite',
        description: 'Popular with locals in the evening. Calm river breeze. Excellent Taj views without ticket rush.',
        bestTime: 'Evening/Sunset',
        culturalTips: ['Visit during sunset', 'Bring camera for views']
      };

      const classification = engine.classifyPlace(mehtabBagh);
      
      expect(classification.category).toBe('local_favorite');
      expect(classification.reasoning).toContain('popular with locals');
    });

    test('should classify Rambagh Garden as local favorite', () => {
      const rambaghGarden: PlaceInfo = {
        name: 'Rambagh Garden (Morning Walks)',
        category: 'local_favorite',
        description: 'Used by locals for exercise. Clean and calm in the morning.',
        bestTime: 'Morning',
        culturalTips: ['Good for morning walks', 'Clean environment']
      };

      const classification = engine.classifyPlace(rambaghGarden);
      
      expect(classification.category).toBe('local_favorite');
      expect(classification.reasoning).toBeTruthy();
    });

    test('should generate correct verdict for local favorite', () => {
      const classification = {
        category: 'local_favorite' as const,
        reasoning: 'Popular with locals and peaceful',
        confidence: 0.9
      };

      const verdict = engine.generateVerdict(classification);
      
      expect(verdict.category).toBe('Local Favorite');
      expect(verdict.emoji).toBe('✅');
      expect(verdict.reasoning).toBe('Popular with locals and peaceful');
    });
  });

  describe('Unknown place handling', () => {
    test('should handle null place info', () => {
      const classification = engine.classifyPlace(null as any);
      
      expect(classification.category).toBe('unknown');
      expect(classification.reasoning).toBe('No place information available');
      expect(classification.confidence).toBe(0);
    });

    test('should handle undefined place info', () => {
      const classification = engine.classifyPlace(undefined as any);
      
      expect(classification.category).toBe('unknown');
      expect(classification.reasoning).toBe('No place information available');
      expect(classification.confidence).toBe(0);
    });

    test('should generate correct verdict for unknown places', () => {
      const classification = {
        category: 'unknown' as const,
        reasoning: 'Place not found in database',
        confidence: 0
      };

      const verdict = engine.generateVerdict(classification);
      
      expect(verdict.category).toBe('Local Context Unknown');
      expect(verdict.emoji).toBe('⚠️');
      expect(verdict.reasoning).toContain('not defined in the local context file');
    });

    test('should handle empty place info gracefully', () => {
      const emptyPlace: PlaceInfo = {
        name: '',
        category: 'mixed',
        description: '',
        culturalTips: []
      };

      const classification = engine.classifyPlace(emptyPlace);
      
      expect(classification.category).toBe('mixed');
      expect(classification.reasoning).toBeTruthy();
      expect(classification.confidence).toBeGreaterThanOrEqual(0);
    });
  });

  describe('Confidence calculation', () => {
    test('should calculate higher confidence for detailed place info', () => {
      const detailedPlace: PlaceInfo = {
        name: 'Detailed Place',
        category: 'local_favorite',
        description: 'This is a very detailed description with lots of information about the place and its characteristics.',
        bestTime: 'Morning',
        localAlternative: 'Alternative place',
        culturalTips: ['Tip 1', 'Tip 2', 'Tip 3'],
        pricingNotes: 'Reasonable prices'
      };

      const classification = engine.classifyPlace(detailedPlace);
      
      expect(classification.confidence).toBeGreaterThan(0.8);
    });

    test('should calculate lower confidence for minimal place info', () => {
      const minimalPlace: PlaceInfo = {
        name: 'Minimal Place',
        category: 'mixed',
        description: 'Short description',
        culturalTips: []
      };

      const classification = engine.classifyPlace(minimalPlace);
      
      expect(classification.confidence).toBeLessThan(0.8);
      expect(classification.confidence).toBeGreaterThan(0);
    });
  });

  describe('Classification rule testing', () => {
    test('should apply tourist trap rules correctly', () => {
      const result = engine.testClassificationRules({
        crowdLevel: 'high',
        localUsage: 'rare',
        pricingInflated: true
      });

      expect(result).toBe('tourist_trap');
    });

    test('should apply local favorite rules correctly', () => {
      const result = engine.testClassificationRules({
        crowdLevel: 'low',
        localUsage: 'regular',
        pricingInflated: false
      });

      expect(result).toBe('local_favorite');
    });

    test('should apply mixed rules correctly', () => {
      const result1 = engine.testClassificationRules({
        crowdLevel: 'medium',
        localUsage: 'occasional',
        pricingInflated: false
      });

      expect(result1).toBe('mixed');

      const result2 = engine.testClassificationRules({
        crowdLevel: 'low',
        localUsage: 'occasional',
        pricingInflated: true
      });

      expect(result2).toBe('mixed');
    });

    test('should default to mixed for unclear characteristics', () => {
      const result = engine.testClassificationRules({
        crowdLevel: 'medium',
        localUsage: 'rare',
        pricingInflated: false
      });

      expect(result).toBe('mixed');
    });
  });

  describe('Reasoning generation', () => {
    test('should generate appropriate reasoning for each category', () => {
      const touristTrap: PlaceInfo = {
        name: 'Tourist Trap',
        category: 'tourist_trap',
        description: 'Crowded place with inflated pricing that locals avoid',
        culturalTips: []
      };

      const mixed: PlaceInfo = {
        name: 'Mixed Place',
        category: 'mixed',
        description: 'Locals visit occasionally, crowded on holidays',
        culturalTips: []
      };

      const localFavorite: PlaceInfo = {
        name: 'Local Favorite',
        category: 'local_favorite',
        description: 'Popular with locals, quiet and peaceful environment',
        culturalTips: []
      };

      const trapClassification = engine.classifyPlace(touristTrap);
      const mixedClassification = engine.classifyPlace(mixed);
      const favoriteClassification = engine.classifyPlace(localFavorite);

      expect(trapClassification.reasoning).toMatch(/crowd|inflated|avoid/);
      expect(mixedClassification.reasoning).toMatch(/occasionally|holiday|mixed/);
      expect(favoriteClassification.reasoning).toMatch(/popular|quiet|peaceful/);
    });
  });
});