import { ResponseFormatter } from '../components/ResponseFormatter';
import { Verdict, PlaceInfo } from '../types/interfaces';

describe('Response Formatter Unit Tests', () => {
  let formatter: ResponseFormatter;

  beforeEach(() => {
    formatter = new ResponseFormatter();
  });

  describe('Mandatory format structure', () => {
    test('should format response with all required sections', () => {
      const verdict: Verdict = {
        category: 'Tourist Trap',
        emoji: '❌',
        reasoning: 'High crowds and inflated pricing'
      };

      const placeInfo: PlaceInfo = {
        name: 'Test Place',
        category: 'tourist_trap',
        description: 'A test place',
        bestTime: 'Morning',
        culturalTips: ['Tip 1', 'Tip 2']
      };

      const response = formatter.formatResponse(verdict, placeInfo, ['Alternative'], ['Cultural tip']);

      expect(response).toHaveProperty('verdict');
      expect(response).toHaveProperty('localReality');
      expect(response).toHaveProperty('bestTimeToVisit');
      expect(response).toHaveProperty('localAlternative');
      expect(response).toHaveProperty('culturalBehaviorTips');

      expect(response.verdict).toBe('Tourist Trap ❌');
      expect(response.localReality).toBe('High crowds and inflated pricing');
      expect(response.bestTimeToVisit).toBe('Morning');
      expect(response.localAlternative).toBe('Alternative');
      expect(response.culturalBehaviorTips).toBe('Cultural tip');
    });

    test('should format full response with section headers', () => {
      const verdict: Verdict = {
        category: 'Local Favorite',
        emoji: '✅',
        reasoning: 'Popular with locals'
      };

      const fullResponse = formatter.formatFullResponse(verdict, null, [], []);

      expect(fullResponse).toContain('### Verdict');
      expect(fullResponse).toContain('### Local Reality');
      expect(fullResponse).toContain('### Best Time to Visit');
      expect(fullResponse).toContain('### Local Alternative');
      expect(fullResponse).toContain('### Cultural & Behavior Tips');

      expect(fullResponse).toContain('Local Favorite ✅');
      expect(fullResponse).toContain('Popular with locals');
    });
  });

  describe('Emoji placement and verdict formatting', () => {
    test('should format tourist trap verdict correctly', () => {
      const verdict: Verdict = {
        category: 'Tourist Trap',
        emoji: '❌',
        reasoning: 'Test reasoning'
      };

      const response = formatter.formatResponse(verdict, null, [], []);
      
      expect(response.verdict).toBe('Tourist Trap ❌');
      expect(response.verdict).toContain('❌');
    });

    test('should format mixed verdict correctly', () => {
      const verdict: Verdict = {
        category: 'Mixed (Tourists + Locals)',
        emoji: '⚠️',
        reasoning: 'Test reasoning'
      };

      const response = formatter.formatResponse(verdict, null, [], []);
      
      expect(response.verdict).toBe('Mixed (Tourists + Locals) ⚠️');
      expect(response.verdict).toContain('⚠️');
    });

    test('should format local favorite verdict correctly', () => {
      const verdict: Verdict = {
        category: 'Local Favorite',
        emoji: '✅',
        reasoning: 'Test reasoning'
      };

      const response = formatter.formatResponse(verdict, null, [], []);
      
      expect(response.verdict).toBe('Local Favorite ✅');
      expect(response.verdict).toContain('✅');
    });

    test('should format unknown verdict correctly', () => {
      const verdict: Verdict = {
        category: 'Local Context Unknown',
        emoji: '⚠️',
        reasoning: 'Test reasoning'
      };

      const response = formatter.formatResponse(verdict, null, [], []);
      
      expect(response.verdict).toBe('Local Context Unknown ⚠️');
      expect(response.verdict).toContain('⚠️');
    });

    test('should only place emojis in verdict section', () => {
      const verdict: Verdict = {
        category: 'Tourist Trap',
        emoji: '❌',
        reasoning: 'No emojis here'
      };

      const response = formatter.formatResponse(verdict, null, [], []);
      
      expect(response.verdict).toContain('❌');
      expect(response.localReality).not.toMatch(/[❌⚠️✅]/);
      expect(response.bestTimeToVisit).not.toMatch(/[❌⚠️✅]/);
      expect(response.culturalBehaviorTips).not.toMatch(/[❌⚠️✅]/);
    });
  });

  describe('Fallback message handling', () => {
    test('should use fallback for missing timing information', () => {
      const verdict: Verdict = {
        category: 'Tourist Trap',
        emoji: '❌',
        reasoning: 'Test'
      };

      const response = formatter.formatResponse(verdict, null, [], []);
      
      expect(response.bestTimeToVisit).toBe('Local timing information not available.');
    });

    test('should use fallback for missing alternatives', () => {
      const verdict: Verdict = {
        category: 'Tourist Trap',
        emoji: '❌',
        reasoning: 'Test'
      };

      const response = formatter.formatResponse(verdict, null, [], []);
      
      expect(response.localAlternative).toBe('No local alternative defined in product.md.');
    });

    test('should use fallback for missing cultural tips', () => {
      const verdict: Verdict = {
        category: 'Tourist Trap',
        emoji: '❌',
        reasoning: 'Test'
      };

      const response = formatter.formatResponse(verdict, null, [], []);
      
      expect(response.culturalBehaviorTips).toBe('Not available.');
    });

    test('should handle empty reasoning gracefully', () => {
      const verdict: Verdict = {
        category: 'Tourist Trap',
        emoji: '❌',
        reasoning: ''
      };

      const response = formatter.formatResponse(verdict, null, [], []);
      
      expect(response.localReality).toBe('No local context information available.');
    });

    test('should handle null place info gracefully', () => {
      const verdict: Verdict = {
        category: 'Local Context Unknown',
        emoji: '⚠️',
        reasoning: 'Place not found'
      };

      const response = formatter.formatResponse(verdict, null, [], []);
      
      expect(response.bestTimeToVisit).toBe('Local timing information not available.');
      expect(response.localAlternative).toBe('No local alternative defined in product.md.');
      expect(response.culturalBehaviorTips).toBe('Not available.');
    });
  });

  describe('Best time formatting', () => {
    test('should use bestTime from place info when available', () => {
      const verdict: Verdict = {
        category: 'Local Favorite',
        emoji: '✅',
        reasoning: 'Test'
      };

      const placeInfo: PlaceInfo = {
        name: 'Test Place',
        category: 'local_favorite',
        description: 'Test description',
        bestTime: 'Early morning',
        culturalTips: []
      };

      const response = formatter.formatResponse(verdict, placeInfo, [], []);
      
      expect(response.bestTimeToVisit).toBe('Early morning');
    });

    test('should extract timing from description when bestTime not available', () => {
      const verdict: Verdict = {
        category: 'Local Favorite',
        emoji: '✅',
        reasoning: 'Test'
      };

      const placeInfo: PlaceInfo = {
        name: 'Test Place',
        category: 'local_favorite',
        description: 'Visit during sunrise for best experience',
        culturalTips: []
      };

      const response = formatter.formatResponse(verdict, placeInfo, [], []);
      
      expect(response.bestTimeToVisit).toBe('Early morning/Sunrise');
    });

    test('should extract evening timing from description', () => {
      const verdict: Verdict = {
        category: 'Local Favorite',
        emoji: '✅',
        reasoning: 'Test'
      };

      const placeInfo: PlaceInfo = {
        name: 'Test Place',
        category: 'local_favorite',
        description: 'Beautiful sunset views in the evening',
        culturalTips: []
      };

      const response = formatter.formatResponse(verdict, placeInfo, [], []);
      
      expect(response.bestTimeToVisit).toBe('Evening/Sunset');
    });
  });

  describe('Cultural tips formatting', () => {
    test('should format single cultural tip', () => {
      const verdict: Verdict = {
        category: 'Local Favorite',
        emoji: '✅',
        reasoning: 'Test'
      };

      const response = formatter.formatResponse(verdict, null, [], ['Single tip']);
      
      expect(response.culturalBehaviorTips).toBe('Single tip');
    });

    test('should format multiple cultural tips as numbered list', () => {
      const verdict: Verdict = {
        category: 'Local Favorite',
        emoji: '✅',
        reasoning: 'Test'
      };

      const tips = ['First tip', 'Second tip', 'Third tip'];
      const response = formatter.formatResponse(verdict, null, [], tips);
      
      expect(response.culturalBehaviorTips).toBe('1. First tip\n2. Second tip\n3. Third tip');
    });

    test('should limit cultural tips to maximum of 3', () => {
      const verdict: Verdict = {
        category: 'Local Favorite',
        emoji: '✅',
        reasoning: 'Test'
      };

      const tips = ['Tip 1', 'Tip 2', 'Tip 3', 'Tip 4', 'Tip 5'];
      const response = formatter.formatResponse(verdict, null, [], tips);
      
      expect(response.culturalBehaviorTips).toBe('1. Tip 1\n2. Tip 2\n3. Tip 3');
      expect(response.culturalBehaviorTips).not.toContain('Tip 4');
      expect(response.culturalBehaviorTips).not.toContain('Tip 5');
    });

    test('should handle empty cultural tips array', () => {
      const verdict: Verdict = {
        category: 'Local Favorite',
        emoji: '✅',
        reasoning: 'Test'
      };

      const response = formatter.formatResponse(verdict, null, [], []);
      
      expect(response.culturalBehaviorTips).toBe('Not available.');
    });
  });

  describe('Alternative suggestions formatting', () => {
    test('should provide alternative for tourist trap', () => {
      const verdict: Verdict = {
        category: 'Tourist Trap',
        emoji: '❌',
        reasoning: 'Test'
      };

      const response = formatter.formatResponse(verdict, null, ['Local alternative'], []);
      
      expect(response.localAlternative).toBe('Local alternative');
    });

    test('should use place info alternative when available', () => {
      const verdict: Verdict = {
        category: 'Tourist Trap',
        emoji: '❌',
        reasoning: 'Test'
      };

      const placeInfo: PlaceInfo = {
        name: 'Test Place',
        category: 'tourist_trap',
        description: 'Test description',
        localAlternative: 'Place alternative',
        culturalTips: []
      };

      const response = formatter.formatResponse(verdict, placeInfo, [], []);
      
      expect(response.localAlternative).toBe('Place alternative');
    });

    test('should prioritize alternatives array over place info', () => {
      const verdict: Verdict = {
        category: 'Tourist Trap',
        emoji: '❌',
        reasoning: 'Test'
      };

      const placeInfo: PlaceInfo = {
        name: 'Test Place',
        category: 'tourist_trap',
        description: 'Test description',
        localAlternative: 'Place alternative',
        culturalTips: []
      };

      const response = formatter.formatResponse(verdict, placeInfo, ['Array alternative'], []);
      
      expect(response.localAlternative).toBe('Array alternative');
    });
  });

  describe('Response validation', () => {
    test('should validate properly formatted response', () => {
      const verdict: Verdict = {
        category: 'Local Favorite',
        emoji: '✅',
        reasoning: 'Test reasoning'
      };

      const response = formatter.formatResponse(verdict, null, [], []);
      
      expect(formatter.validateResponseFormat(response)).toBe(true);
    });

    test('should reject response missing required sections', () => {
      const invalidResponse = {
        verdict: 'Test ✅',
        localReality: 'Test'
        // Missing other required sections
      } as any;

      expect(formatter.validateResponseFormat(invalidResponse)).toBe(false);
    });

    test('should reject response with empty sections', () => {
      const invalidResponse = {
        verdict: '',
        localReality: 'Test',
        bestTimeToVisit: 'Test',
        localAlternative: 'Test',
        culturalBehaviorTips: 'Test'
      };

      expect(formatter.validateResponseFormat(invalidResponse)).toBe(false);
    });

    test('should reject response without emoji in verdict', () => {
      const invalidResponse = {
        verdict: 'Local Favorite',
        localReality: 'Test',
        bestTimeToVisit: 'Test',
        localAlternative: 'Test',
        culturalBehaviorTips: 'Test'
      };

      expect(formatter.validateResponseFormat(invalidResponse)).toBe(false);
    });
  });
});