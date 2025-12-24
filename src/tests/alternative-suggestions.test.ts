import { ResponseFormatter } from '../components/ResponseFormatter';
import { Verdict, PlaceInfo } from '../types/interfaces';

describe('Alternative Suggestions Unit Tests', () => {
  let formatter: ResponseFormatter;

  beforeEach(() => {
    formatter = new ResponseFormatter();
  });

  describe('Tourist trap alternative provision', () => {
    test('should provide alternative from alternatives array for tourist trap', () => {
      const verdict: Verdict = {
        category: 'Tourist Trap',
        emoji: '❌',
        reasoning: 'High crowds and inflated pricing'
      };

      const alternatives = ['Mehtab Bagh (Sunset)', 'Soami Bagh'];
      const response = formatter.formatResponse(verdict, null, alternatives, []);

      expect(response.localAlternative).toBe('Mehtab Bagh (Sunset)');
    });

    test('should provide alternative from place info for tourist trap', () => {
      const verdict: Verdict = {
        category: 'Tourist Trap',
        emoji: '❌',
        reasoning: 'High crowds and inflated pricing'
      };

      const placeInfo: PlaceInfo = {
        name: 'Taj Mahal (Daytime)',
        category: 'tourist_trap',
        description: 'Crowded during day',
        localAlternative: 'Locals prefer river-side views instead',
        culturalTips: []
      };

      const response = formatter.formatResponse(verdict, placeInfo, [], []);

      expect(response.localAlternative).toBe('Locals prefer river-side views instead');
    });

    test('should prioritize alternatives array over place info', () => {
      const verdict: Verdict = {
        category: 'Tourist Trap',
        emoji: '❌',
        reasoning: 'High crowds and inflated pricing'
      };

      const placeInfo: PlaceInfo = {
        name: 'Taj Mahal (Daytime)',
        category: 'tourist_trap',
        description: 'Crowded during day',
        localAlternative: 'Place info alternative',
        culturalTips: []
      };

      const alternatives = ['Array alternative'];
      const response = formatter.formatResponse(verdict, placeInfo, alternatives, []);

      expect(response.localAlternative).toBe('Array alternative');
    });

    test('should use fallback message when no alternatives available for tourist trap', () => {
      const verdict: Verdict = {
        category: 'Tourist Trap',
        emoji: '❌',
        reasoning: 'High crowds and inflated pricing'
      };

      const response = formatter.formatResponse(verdict, null, [], []);

      expect(response.localAlternative).toBe('No local alternative defined in product.md.');
    });
  });

  describe('Fallback message for missing alternatives', () => {
    test('should show fallback message when place info has no alternative', () => {
      const verdict: Verdict = {
        category: 'Tourist Trap',
        emoji: '❌',
        reasoning: 'Test reasoning'
      };

      const placeInfo: PlaceInfo = {
        name: 'Test Place',
        category: 'tourist_trap',
        description: 'Test description',
        culturalTips: []
        // No localAlternative property
      };

      const response = formatter.formatResponse(verdict, placeInfo, [], []);

      expect(response.localAlternative).toBe('No local alternative defined in product.md.');
    });

    test('should show fallback message for mixed places without alternatives', () => {
      const verdict: Verdict = {
        category: 'Mixed (Tourists + Locals)',
        emoji: '⚠️',
        reasoning: 'Test reasoning'
      };

      const response = formatter.formatResponse(verdict, null, [], []);

      expect(response.localAlternative).toBe('No local alternative defined in product.md.');
    });

    test('should show fallback message for local favorites without alternatives', () => {
      const verdict: Verdict = {
        category: 'Local Favorite',
        emoji: '✅',
        reasoning: 'Test reasoning'
      };

      const response = formatter.formatResponse(verdict, null, [], []);

      expect(response.localAlternative).toBe('No local alternative defined in product.md.');
    });
  });

  describe('Timing recommendations for alternatives', () => {
    test('should include timing when place has bestTime', () => {
      const verdict: Verdict = {
        category: 'Tourist Trap',
        emoji: '❌',
        reasoning: 'Test reasoning'
      };

      const placeInfo: PlaceInfo = {
        name: 'Test Place',
        category: 'tourist_trap',
        description: 'Test description',
        bestTime: 'Early morning for best experience',
        localAlternative: 'Alternative place',
        culturalTips: []
      };

      const response = formatter.formatResponse(verdict, placeInfo, [], []);

      expect(response.localAlternative).toBe('Alternative place');
      expect(response.bestTimeToVisit).toBe('Early morning for best experience');
    });

    test('should extract timing from description when bestTime not available', () => {
      const verdict: Verdict = {
        category: 'Tourist Trap',
        emoji: '❌',
        reasoning: 'Test reasoning'
      };

      const placeInfo: PlaceInfo = {
        name: 'Test Place',
        category: 'tourist_trap',
        description: 'Visit during sunset for beautiful views',
        localAlternative: 'Alternative place',
        culturalTips: []
      };

      const response = formatter.formatResponse(verdict, placeInfo, [], []);

      expect(response.localAlternative).toBe('Alternative place');
      expect(response.bestTimeToVisit).toBe('Evening/Sunset');
    });

    test('should provide timing fallback when no timing info available', () => {
      const verdict: Verdict = {
        category: 'Tourist Trap',
        emoji: '❌',
        reasoning: 'Test reasoning'
      };

      const placeInfo: PlaceInfo = {
        name: 'Test Place',
        category: 'tourist_trap',
        description: 'No timing information here',
        localAlternative: 'Alternative place',
        culturalTips: []
      };

      const response = formatter.formatResponse(verdict, placeInfo, [], []);

      expect(response.localAlternative).toBe('Alternative place');
      expect(response.bestTimeToVisit).toBe('Local timing information not available.');
    });
  });

  describe('Alternative handling for different verdict types', () => {
    test('should handle alternatives for mixed places', () => {
      const verdict: Verdict = {
        category: 'Mixed (Tourists + Locals)',
        emoji: '⚠️',
        reasoning: 'Locals visit occasionally'
      };

      const alternatives = ['Better local option'];
      const response = formatter.formatResponse(verdict, null, alternatives, []);

      expect(response.localAlternative).toBe('Better local option');
    });

    test('should handle alternatives for local favorites', () => {
      const verdict: Verdict = {
        category: 'Local Favorite',
        emoji: '✅',
        reasoning: 'Popular with locals'
      };

      const alternatives = ['Another local spot'];
      const response = formatter.formatResponse(verdict, null, alternatives, []);

      expect(response.localAlternative).toBe('Another local spot');
    });

    test('should handle alternatives for unknown places', () => {
      const verdict: Verdict = {
        category: 'Local Context Unknown',
        emoji: '⚠️',
        reasoning: 'Place not in database'
      };

      const alternatives = ['Known alternative'];
      const response = formatter.formatResponse(verdict, null, alternatives, []);

      expect(response.localAlternative).toBe('Known alternative');
    });
  });

  describe('Edge cases', () => {
    test('should handle empty string alternatives', () => {
      const verdict: Verdict = {
        category: 'Tourist Trap',
        emoji: '❌',
        reasoning: 'Test reasoning'
      };

      const alternatives = ['', 'Valid alternative'];
      const response = formatter.formatResponse(verdict, null, alternatives, []);

      // Should use first alternative even if empty (this tests current behavior)
      expect(response.localAlternative).toBe('');
    });

    test('should handle multiple alternatives and use only first', () => {
      const verdict: Verdict = {
        category: 'Tourist Trap',
        emoji: '❌',
        reasoning: 'Test reasoning'
      };

      const alternatives = ['First option', 'Second option', 'Third option'];
      const response = formatter.formatResponse(verdict, null, alternatives, []);

      expect(response.localAlternative).toBe('First option');
    });

    test('should handle null place info with alternatives', () => {
      const verdict: Verdict = {
        category: 'Tourist Trap',
        emoji: '❌',
        reasoning: 'Test reasoning'
      };

      const alternatives = ['Alternative for null place'];
      const response = formatter.formatResponse(verdict, null, alternatives, []);

      expect(response.localAlternative).toBe('Alternative for null place');
    });
  });

  describe('Real-world examples from product.md', () => {
    test('should handle Taj Mahal tourist trap with river-side alternative', () => {
      const verdict: Verdict = {
        category: 'Tourist Trap',
        emoji: '❌',
        reasoning: 'Locals rarely visit during the day. Extremely crowded after 9:00 AM. High entry fees.'
      };

      const placeInfo: PlaceInfo = {
        name: 'Taj Mahal (Daytime)',
        category: 'tourist_trap',
        description: 'Locals rarely visit during the day. Extremely crowded after 9:00 AM. High entry fees.',
        bestTime: 'Sunrise only',
        localAlternative: 'Locals prefer river-side views instead',
        culturalTips: ['Best time: Sunrise only', 'Locals prefer river-side views instead']
      };

      const response = formatter.formatResponse(verdict, placeInfo, [], []);

      expect(response.localAlternative).toBe('Locals prefer river-side views instead');
      expect(response.bestTimeToVisit).toBe('Sunrise only');
    });

    test('should handle Sadar Bazaar with specific shop recommendations', () => {
      const verdict: Verdict = {
        category: 'Tourist Trap',
        emoji: '❌',
        reasoning: 'Prices inflated for tourists. Aggressive vendors. Food hygiene is unreliable.'
      };

      const placeInfo: PlaceInfo = {
        name: 'Sadar Bazaar (Evenings)',
        category: 'tourist_trap',
        description: 'Prices inflated for tourists. Aggressive vendors. Food hygiene is unreliable.',
        culturalTips: ['Locals avoid weekends', 'Only specific shops are trusted']
      };

      const response = formatter.formatResponse(verdict, placeInfo, [], []);

      expect(response.localAlternative).toBe('No local alternative defined in product.md.');
    });
  });
});