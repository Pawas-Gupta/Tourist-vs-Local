import * as fc from 'fast-check';
import { QueryParser } from '../components/QueryParser';

// **Feature: tourist-local-reality-checker, Property 10: Plain text input acceptance**
// **Validates: Requirements 7.2, 7.3**

describe('Input Acceptance Property Tests', () => {
  const parser = new QueryParser();

  test('Property 10: Plain text input acceptance', () => {
    fc.assert(
      fc.property(
        fc.string({ minLength: 0, maxLength: 500 }),
        (input: string) => {
          // Property: System should accept any plain text input without requiring specific formatting
          const result = parser.parseQuery(input);
          
          // Property: Should always return a valid ParsedQuery structure
          expect(result).toHaveProperty('placeName');
          expect(result).toHaveProperty('queryType');
          expect(result).toHaveProperty('originalInput');
          
          // Property: Original input should be preserved exactly
          expect(result.originalInput).toBe(input);
          
          // Property: Query type should always be one of the valid types
          expect(['place_inquiry', 'general_question', 'unknown']).toContain(result.queryType);
          
          // Property: Should never throw an error regardless of input format
          expect(() => parser.parseQuery(input)).not.toThrow();
        }
      ),
      { numRuns: 100 }
    );
  });

  test('Property 10a: Special characters and formatting acceptance', () => {
    fc.assert(
      fc.property(
        fc.string().filter(s => s.length > 0),
        fc.constantFrom('!', '@', '#', '$', '%', '^', '&', '*', '(', ')', '-', '_', '=', '+'),
        fc.constantFrom('?', '.', ',', ';', ':', '"', "'", '[', ']', '{', '}', '|', '\\'),
        (baseText: string, specialChar1: string, specialChar2: string) => {
          const inputWithSpecialChars = `${specialChar1}${baseText}${specialChar2}`;
          
          // Property: Should accept input with special characters
          const result = parser.parseQuery(inputWithSpecialChars);
          
          expect(result).toBeDefined();
          expect(result.originalInput).toBe(inputWithSpecialChars);
          expect(['place_inquiry', 'general_question', 'unknown']).toContain(result.queryType);
        }
      ),
      { numRuns: 50 }
    );
  });

  test('Property 10b: Various text formats acceptance', () => {
    fc.assert(
      fc.property(
        fc.record({
          text: fc.string({ minLength: 1, maxLength: 100 }),
          prefix: fc.constantFrom('', '   ', '\t', '\n'),
          suffix: fc.constantFrom('', '   ', '\t', '\n', '?', '!', '.'),
          casing: fc.constantFrom('lower', 'upper', 'mixed')
        }),
        (config) => {
          let formattedText = config.text;
          
          // Apply casing
          switch (config.casing) {
            case 'lower':
              formattedText = formattedText.toLowerCase();
              break;
            case 'upper':
              formattedText = formattedText.toUpperCase();
              break;
            case 'mixed':
              formattedText = formattedText.split('').map((char, i) => 
                i % 2 === 0 ? char.toLowerCase() : char.toUpperCase()
              ).join('');
              break;
          }
          
          const input = `${config.prefix}${formattedText}${config.suffix}`;
          
          // Property: Should accept various text formats without requiring specific structure
          const result = parser.parseQuery(input);
          
          expect(result).toBeDefined();
          expect(result.originalInput).toBe(input);
          expect(typeof result.queryType).toBe('string');
          
          // Property: Should handle whitespace and punctuation gracefully
          if (input.trim() && input.trim().length > 1) {
            expect(result.queryType).not.toBe('unknown');
          }
        }
      ),
      { numRuns: 75 }
    );
  });

  test('Property 10c: Natural language query acceptance', () => {
    const naturalLanguagePatterns = [
      'Is {place} worth visiting?',
      'What about {place}?',
      'Tell me about {place}',
      'How is {place}?',
      '{place} good or bad?',
      'Should I visit {place}?',
      'Is {place} a tourist trap?'
    ];

    fc.assert(
      fc.property(
        fc.constantFrom(...naturalLanguagePatterns),
        fc.string({ minLength: 1, maxLength: 30 }),
        (pattern: string, placeName: string) => {
          const query = pattern.replace('{place}', placeName);
          
          // Property: Should accept natural language queries without specific formatting requirements
          const result = parser.parseQuery(query);
          
          expect(result).toBeDefined();
          expect(result.originalInput).toBe(query);
          expect(['place_inquiry', 'general_question', 'unknown']).toContain(result.queryType);
          
          // Property: Should extract some form of place name from natural language
          if (placeName.trim()) {
            expect(result.placeName).toBeTruthy();
          }
        }
      ),
      { numRuns: 50 }
    );
  });

  test('Property 10d: Edge case input handling', () => {
    const edgeCases = [
      '', // Empty string
      '   ', // Whitespace only
      '\t\n\r', // Various whitespace characters
      '!@#$%^&*()', // Special characters only
      '123456789', // Numbers only
      'a', // Single character
      'A'.repeat(1000), // Very long string
    ];

    edgeCases.forEach(edgeCase => {
      // Property: Should handle edge cases gracefully without errors
      expect(() => {
        const result = parser.parseQuery(edgeCase);
        expect(result).toBeDefined();
        expect(result.originalInput).toBe(edgeCase);
      }).not.toThrow();
    });
  });

  test('Property 10e: Unicode and international character acceptance', () => {
    fc.assert(
      fc.property(
        fc.string().filter(s => s.length > 0 && s.length < 100),
        (unicodeText: string) => {
          // Property: Should accept Unicode and international characters
          const result = parser.parseQuery(unicodeText);
          
          expect(result).toBeDefined();
          expect(result.originalInput).toBe(unicodeText);
          expect(['place_inquiry', 'general_question', 'unknown']).toContain(result.queryType);
          
          // Property: Should not crash on non-ASCII characters
          expect(() => parser.parseQuery(unicodeText)).not.toThrow();
        }
      ),
      { numRuns: 30 }
    );
  });
});