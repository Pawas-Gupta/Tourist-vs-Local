import * as fc from 'fast-check';
import { QueryParser, ParsedQuery } from '../types/interfaces';

// **Feature: tourist-local-reality-checker, Property 1: Query parsing extracts place names**
// **Validates: Requirements 1.1**

// Mock implementation for testing - will be replaced with actual implementation
class MockQueryParser implements QueryParser {
  parseQuery(input: string): ParsedQuery {
    // Simple mock implementation for testing
    const trimmedInput = input.trim();
    
    if (!trimmedInput) {
      return {
        placeName: null,
        queryType: 'unknown',
        originalInput: input
      };
    }

    // Basic place name extraction - looks for common place patterns
    const placePatterns = [
      /(?:taj mahal|agra fort|mehtab bagh|sadar bazaar|fatehpur sikri|soami bagh|rambagh garden)/i,
      /(?:is|about|visit|visiting|worth|good|bad)\s+(.+?)(?:\?|$)/i,
      /^(.+?)(?:\s+(?:worth|good|bad|tourist|trap))/i
    ];

    for (const pattern of placePatterns) {
      const match = trimmedInput.match(pattern);
      if (match) {
        const placeName = match[1] || match[0];
        return {
          placeName: placeName.trim(),
          queryType: 'place_inquiry',
          originalInput: input
        };
      }
    }

    // If no specific pattern matches, try to extract the main subject
    const words = trimmedInput.split(/\s+/);
    if (words.length > 0) {
      return {
        placeName: words[0],
        queryType: 'general_question',
        originalInput: input
      };
    }

    return {
      placeName: null,
      queryType: 'unknown',
      originalInput: input
    };
  }
}

describe('Query Parser Property Tests', () => {
  const parser = new MockQueryParser();

  test('Property 1: Query parsing extracts place names correctly', () => {
    fc.assert(
      fc.property(
        fc.string({ minLength: 0, maxLength: 200 }),
        (input: string) => {
          const result = parser.parseQuery(input);
          
          // Property: Result should always have the required structure
          expect(result).toHaveProperty('placeName');
          expect(result).toHaveProperty('queryType');
          expect(result).toHaveProperty('originalInput');
          
          // Property: Original input should be preserved
          expect(result.originalInput).toBe(input);
          
          // Property: Query type should be one of the valid types
          expect(['place_inquiry', 'general_question', 'unknown']).toContain(result.queryType);
          
          // Property: If input is empty or whitespace, placeName should be null
          if (!input.trim()) {
            expect(result.placeName).toBeNull();
            expect(result.queryType).toBe('unknown');
          }
          
          // Property: If placeName is not null, it should be a non-empty string
          if (result.placeName !== null) {
            expect(typeof result.placeName).toBe('string');
            expect(result.placeName.length).toBeGreaterThan(0);
          }
        }
      ),
      { numRuns: 100 }
    );
  });

  test('Property 1a: Known place names are correctly identified', () => {
    const knownPlaces = [
      'Taj Mahal',
      'Agra Fort', 
      'Mehtab Bagh',
      'Sadar Bazaar',
      'Fatehpur Sikri',
      'Soami Bagh',
      'Rambagh Garden'
    ];

    fc.assert(
      fc.property(
        fc.constantFrom(...knownPlaces),
        fc.constantFrom('', 'Is ', 'What about ', 'Tell me about '),
        fc.constantFrom('', '?', ' worth visiting?', ' good or bad?'),
        (place: string, prefix: string, suffix: string) => {
          const query = `${prefix}${place}${suffix}`;
          const result = parser.parseQuery(query);
          
          // Property: Known places should be identified
          expect(result.placeName).toBeTruthy();
          expect(result.queryType).not.toBe('unknown');
          
          // Property: Place name should contain the original place name (case insensitive)
          if (result.placeName) {
            expect(result.placeName.toLowerCase()).toContain(place.toLowerCase().split(' ')[0]);
          }
        }
      ),
      { numRuns: 100 }
    );
  });

  test('Property 1b: Empty and whitespace inputs return null placeName', () => {
    fc.assert(
      fc.property(
        fc.string().filter(s => !s.trim()),
        (emptyInput: string) => {
          const result = parser.parseQuery(emptyInput);
          
          // Property: Empty inputs should return null placeName
          expect(result.placeName).toBeNull();
          expect(result.queryType).toBe('unknown');
        }
      ),
      { numRuns: 50 }
    );
  });
});