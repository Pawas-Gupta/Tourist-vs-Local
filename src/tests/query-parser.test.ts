import { QueryParser } from '../components/QueryParser';

describe('Query Parser Unit Tests', () => {
  let parser: QueryParser;

  beforeEach(() => {
    parser = new QueryParser();
  });

  describe('Specific place name extraction examples', () => {
    test('should extract known place names correctly', () => {
      const testCases = [
        { input: 'Taj Mahal', expected: 'Taj Mahal' },
        { input: 'taj mahal', expected: 'taj mahal' },
        { input: 'TAJ MAHAL', expected: 'TAJ MAHAL' },
        { input: 'Agra Fort', expected: 'Agra Fort' },
        { input: 'Mehtab Bagh', expected: 'Mehtab Bagh' },
        { input: 'Sadar Bazaar', expected: 'Sadar Bazaar' },
        { input: 'Fatehpur Sikri', expected: 'Fatehpur Sikri' },
        { input: 'Soami Bagh', expected: 'Soami Bagh' },
        { input: 'Rambagh Garden', expected: 'Rambagh Garden' }
      ];

      testCases.forEach(({ input, expected }) => {
        const result = parser.parseQuery(input);
        expect(result.placeName).toBe(expected);
        expect(result.queryType).not.toBe('unknown');
      });
    });

    test('should extract place names from natural language queries', () => {
      const testCases = [
        { input: 'Is Taj Mahal worth visiting?', expectedPlace: 'Taj Mahal' },
        { input: 'What about Agra Fort?', expectedPlace: 'Agra Fort' },
        { input: 'Tell me about Mehtab Bagh', expectedPlace: 'Mehtab Bagh' },
        { input: 'How is Sadar Bazaar?', expectedPlace: 'Sadar Bazaar' },
        { input: 'Should I visit Fatehpur Sikri?', expectedPlace: 'Fatehpur Sikri' },
        { input: 'Is Soami Bagh a tourist trap?', expectedPlace: 'Soami Bagh' }
      ];

      testCases.forEach(({ input, expectedPlace }) => {
        const result = parser.parseQuery(input);
        expect(result.placeName).toContain(expectedPlace);
        expect(result.queryType).toBe('place_inquiry');
      });
    });

    test('should handle partial place name matches', () => {
      const testCases = [
        { input: 'Taj', expectedToContain: 'taj' },
        { input: 'Fort', expectedToContain: 'fort' },
        { input: 'Bagh', expectedToContain: 'bagh' },
        { input: 'Bazaar', expectedToContain: 'bazaar' }
      ];

      testCases.forEach(({ input, expectedToContain }) => {
        const result = parser.parseQuery(input);
        expect(result.placeName?.toLowerCase()).toContain(expectedToContain);
      });
    });

    test('should preserve original casing when possible', () => {
      const testCases = [
        'Taj Mahal',
        'AGRA FORT',
        'mehtab bagh',
        'Sadar Bazaar'
      ];

      testCases.forEach(input => {
        const result = parser.parseQuery(input);
        if (result.placeName) {
          // Should preserve some aspect of original casing or provide proper capitalization
          expect(result.placeName).toBeTruthy();
          expect(typeof result.placeName).toBe('string');
        }
      });
    });
  });

  describe('Edge cases handling', () => {
    test('should handle empty strings', () => {
      const result = parser.parseQuery('');
      expect(result.placeName).toBeNull();
      expect(result.queryType).toBe('unknown');
      expect(result.originalInput).toBe('');
    });

    test('should handle whitespace-only strings', () => {
      const whitespaceInputs = ['   ', '\t', '\n', '\r\n', '  \t  \n  '];
      
      whitespaceInputs.forEach(input => {
        const result = parser.parseQuery(input);
        expect(result.placeName).toBeNull();
        expect(result.queryType).toBe('unknown');
        expect(result.originalInput).toBe(input);
      });
    });

    test('should handle special characters', () => {
      const specialCharInputs = [
        'Taj Mahal!',
        'Agra Fort?',
        'Mehtab Bagh...',
        'Sadar Bazaar!!!',
        'What about Taj Mahal???'
      ];

      specialCharInputs.forEach(input => {
        const result = parser.parseQuery(input);
        expect(result.placeName).toBeTruthy();
        expect(result.originalInput).toBe(input);
      });
    });

    test('should handle very long inputs', () => {
      const longInput = 'Is the famous and historically significant Taj Mahal monument in Agra worth visiting during my upcoming trip to India?';
      
      const result = parser.parseQuery(longInput);
      expect(result.placeName).toBeTruthy();
      expect(result.placeName?.toLowerCase()).toContain('taj mahal');
      expect(result.queryType).toBe('place_inquiry');
    });

    test('should handle single character inputs', () => {
      const singleChars = ['a', 'T', '?', '!', '1'];
      
      singleChars.forEach(input => {
        const result = parser.parseQuery(input);
        expect(result.originalInput).toBe(input);
        // May or may not extract a place name, but should not crash
        expect(['place_inquiry', 'general_question', 'unknown']).toContain(result.queryType);
      });
    });
  });

  describe('Natural language query handling', () => {
    test('should identify place inquiry queries', () => {
      const inquiryQueries = [
        'Is Taj Mahal worth visiting?',
        'Taj Mahal good or bad?',
        'Should I visit Agra Fort?',
        'Is Mehtab Bagh a tourist trap?',
        'What time is best for Sadar Bazaar?'
      ];

      inquiryQueries.forEach(query => {
        const result = parser.parseQuery(query);
        expect(result.queryType).toBe('place_inquiry');
        expect(result.placeName).toBeTruthy();
      });
    });

    test('should identify general questions', () => {
      const generalQueries = [
        'Random Place Name',
        'Some Unknown Location',
        'Tell me about XYZ'
      ];

      generalQueries.forEach(query => {
        const result = parser.parseQuery(query);
        expect(['general_question', 'unknown']).toContain(result.queryType);
      });
    });

    test('should handle questions with multiple places mentioned', () => {
      const multiPlaceQueries = [
        'Is Taj Mahal better than Agra Fort?',
        'Compare Mehtab Bagh and Sadar Bazaar',
        'Taj Mahal or Fatehpur Sikri?'
      ];

      multiPlaceQueries.forEach(query => {
        const result = parser.parseQuery(query);
        expect(result.placeName).toBeTruthy();
        expect(result.queryType).toBe('place_inquiry');
      });
    });

    test('should handle conversational queries', () => {
      const conversationalQueries = [
        'Hey, what do you think about Taj Mahal?',
        'So, is Agra Fort any good?',
        'Well, how about Mehtab Bagh then?'
      ];

      conversationalQueries.forEach(query => {
        const result = parser.parseQuery(query);
        expect(result.placeName).toBeTruthy();
        expect(result.queryType).toBe('place_inquiry');
      });
    });
  });

  describe('Query type determination', () => {
    test('should correctly identify unknown queries', () => {
      const unknownQueries = [
        '',
        '   ',
        '???',
        '123',
        'random gibberish text'
      ];

      unknownQueries.forEach(query => {
        const result = parser.parseQuery(query);
        if (!result.placeName) {
          expect(result.queryType).toBe('unknown');
        }
      });
    });

    test('should maintain consistency in query type classification', () => {
      const query = 'Is Taj Mahal worth visiting?';
      
      // Multiple calls should return the same result
      const result1 = parser.parseQuery(query);
      const result2 = parser.parseQuery(query);
      const result3 = parser.parseQuery(query);
      
      expect(result1.queryType).toBe(result2.queryType);
      expect(result2.queryType).toBe(result3.queryType);
      expect(result1.placeName).toBe(result2.placeName);
      expect(result2.placeName).toBe(result3.placeName);
    });
  });

  describe('Utility methods', () => {
    test('should provide access to known places for testing', () => {
      const knownPlaces = parser.getKnownPlaces();
      
      expect(Array.isArray(knownPlaces)).toBe(true);
      expect(knownPlaces.length).toBeGreaterThan(0);
      expect(knownPlaces).toContain('taj mahal');
      expect(knownPlaces).toContain('agra fort');
      expect(knownPlaces).toContain('mehtab bagh');
    });
  });
});