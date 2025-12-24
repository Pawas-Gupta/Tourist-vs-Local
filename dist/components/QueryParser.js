"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.QueryParser = void 0;
class QueryParser {
    constructor() {
        this.knownPlaces = [
            'taj mahal',
            'agra fort',
            'mehtab bagh',
            'sadar bazaar',
            'fatehpur sikri',
            'soami bagh',
            'rambagh garden'
        ];
        this.questionWords = [
            'is', 'are', 'what', 'where', 'when', 'how', 'why', 'which',
            'should', 'would', 'could', 'can', 'will', 'do', 'does'
        ];
        this.placeInquiryPatterns = [
            /(?:is|about|visit|visiting|worth|good|bad|tell me about|what about)\s+(.+?)(?:\?|$)/i,
            /(.+?)\s+(?:worth|good|bad|tourist|trap|local|favorite|mixed)/i,
            /(?:how is|what's)\s+(.+?)(?:\?|$)/i
        ];
    }
    parseQuery(input) {
        const trimmedInput = input.trim();
        if (!trimmedInput) {
            return {
                placeName: null,
                queryType: 'unknown',
                originalInput: input
            };
        }
        // Normalize input for processing
        const normalizedInput = this.normalizeInput(trimmedInput);
        // Try to extract place name using various strategies
        const placeName = this.extractPlaceName(normalizedInput, trimmedInput);
        // Determine query type
        const queryType = this.determineQueryType(normalizedInput, placeName);
        return {
            placeName,
            queryType,
            originalInput: input
        };
    }
    normalizeInput(input) {
        return input.toLowerCase()
            .replace(/[^\w\s]/g, ' ') // Replace punctuation with spaces
            .replace(/\s+/g, ' ') // Normalize whitespace
            .trim();
    }
    extractPlaceName(normalizedInput, originalInput) {
        // Strategy 1: Direct match with known places
        const directMatch = this.findDirectPlaceMatch(normalizedInput);
        if (directMatch) {
            return this.preserveOriginalCase(directMatch, originalInput);
        }
        // Strategy 2: Pattern-based extraction
        const patternMatch = this.extractFromPatterns(originalInput);
        if (patternMatch) {
            return patternMatch;
        }
        // Strategy 3: Partial match with known places
        const partialMatch = this.findPartialPlaceMatch(normalizedInput);
        if (partialMatch) {
            return this.preserveOriginalCase(partialMatch, originalInput);
        }
        // Strategy 4: Extract main subject (first significant word/phrase)
        const subjectMatch = this.extractMainSubject(normalizedInput, originalInput);
        if (subjectMatch) {
            return subjectMatch;
        }
        return null;
    }
    findDirectPlaceMatch(normalizedInput) {
        for (const place of this.knownPlaces) {
            if (normalizedInput.includes(place)) {
                return place;
            }
        }
        return null;
    }
    extractFromPatterns(input) {
        for (const pattern of this.placeInquiryPatterns) {
            const match = input.match(pattern);
            if (match && match[1]) {
                const extracted = match[1].trim();
                if (extracted.length > 0) {
                    return extracted;
                }
            }
        }
        return null;
    }
    findPartialPlaceMatch(normalizedInput) {
        const words = normalizedInput.split(' ');
        for (const place of this.knownPlaces) {
            const placeWords = place.split(' ');
            // Check if any significant word from the place name appears in input
            for (const placeWord of placeWords) {
                if (placeWord.length > 2 && words.includes(placeWord)) {
                    return place;
                }
            }
        }
        return null;
    }
    extractMainSubject(normalizedInput, originalInput) {
        const words = normalizedInput.split(' ');
        // Skip common question words at the beginning
        let startIndex = 0;
        while (startIndex < words.length && this.questionWords.includes(words[startIndex])) {
            startIndex++;
        }
        // Skip common prepositions and articles
        const skipWords = ['the', 'a', 'an', 'in', 'at', 'on', 'to', 'for', 'of', 'with'];
        while (startIndex < words.length && skipWords.includes(words[startIndex])) {
            startIndex++;
        }
        if (startIndex < words.length) {
            // Extract 1-3 words as the main subject
            const subjectWords = words.slice(startIndex, Math.min(startIndex + 3, words.length));
            const subject = subjectWords.join(' ');
            // Return with original casing preserved
            return this.preserveOriginalCase(subject, originalInput);
        }
        return null;
    }
    preserveOriginalCase(extracted, originalInput) {
        const normalizedExtracted = extracted.toLowerCase();
        const normalizedOriginal = originalInput.toLowerCase();
        const startIndex = normalizedOriginal.indexOf(normalizedExtracted);
        if (startIndex !== -1) {
            return originalInput.substring(startIndex, startIndex + extracted.length);
        }
        // If exact match not found, return the extracted text with proper capitalization
        return this.capitalizeWords(extracted);
    }
    capitalizeWords(text) {
        return text.split(' ')
            .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
            .join(' ');
    }
    determineQueryType(normalizedInput, placeName) {
        if (!placeName) {
            return 'unknown';
        }
        // Check if it's a specific place inquiry
        const inquiryIndicators = [
            'worth', 'good', 'bad', 'visit', 'visiting', 'tourist', 'trap',
            'local', 'favorite', 'recommend', 'should', 'time', 'when'
        ];
        const hasInquiryIndicator = inquiryIndicators.some(indicator => normalizedInput.includes(indicator));
        if (hasInquiryIndicator || this.knownPlaces.some(place => normalizedInput.includes(place))) {
            return 'place_inquiry';
        }
        return 'general_question';
    }
    // Utility method for testing and debugging
    getKnownPlaces() {
        return [...this.knownPlaces];
    }
}
exports.QueryParser = QueryParser;
//# sourceMappingURL=QueryParser.js.map