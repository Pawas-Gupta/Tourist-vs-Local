"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ClassificationEngine = void 0;
class ClassificationEngine {
    classifyPlace(placeInfo) {
        if (!placeInfo) {
            return {
                category: 'unknown',
                reasoning: 'No place information available',
                confidence: 0
            };
        }
        // Use the category from the knowledge base as the primary classification
        const category = placeInfo.category;
        const reasoning = this.generateReasoning(placeInfo);
        const confidence = this.calculateConfidence(placeInfo);
        return {
            category,
            reasoning,
            confidence
        };
    }
    generateVerdict(classification) {
        const { category } = classification;
        switch (category) {
            case 'tourist_trap':
                return {
                    category: 'Tourist Trap',
                    emoji: '❌',
                    reasoning: classification.reasoning
                };
            case 'mixed':
                return {
                    category: 'Mixed (Tourists + Locals)',
                    emoji: '⚠️',
                    reasoning: classification.reasoning
                };
            case 'local_favorite':
                return {
                    category: 'Local Favorite',
                    emoji: '✅',
                    reasoning: classification.reasoning
                };
            case 'unknown':
            default:
                return {
                    category: 'Local Context Unknown',
                    emoji: '⚠️',
                    reasoning: 'This place is not defined in the local context file (product.md). A reliable local judgment cannot be made.'
                };
        }
    }
    generateReasoning(placeInfo) {
        const { category, description } = placeInfo;
        switch (category) {
            case 'tourist_trap':
                return this.generateTouristTrapReasoning(placeInfo);
            case 'mixed':
                return this.generateMixedReasoning(placeInfo);
            case 'local_favorite':
                return this.generateLocalFavoriteReasoning(placeInfo);
            default:
                return description || 'No specific reasoning available';
        }
    }
    generateTouristTrapReasoning(placeInfo) {
        const reasons = [];
        // Check for tourist trap indicators from description
        const description = placeInfo.description.toLowerCase();
        if (description.includes('crowd') || description.includes('crowded')) {
            reasons.push('experiences high crowds');
        }
        if (description.includes('inflated') || description.includes('high') && description.includes('price')) {
            reasons.push('has inflated pricing for tourists');
        }
        if (description.includes('locals') && (description.includes('avoid') || description.includes('rarely'))) {
            reasons.push('is avoided by locals');
        }
        if (description.includes('tourist') && description.includes('focused')) {
            reasons.push('is primarily tourist-focused');
        }
        if (reasons.length === 0) {
            return placeInfo.description || 'Classified as tourist trap based on local knowledge';
        }
        return `This place ${reasons.join(', ')}.`;
    }
    generateMixedReasoning(placeInfo) {
        const reasons = [];
        const description = placeInfo.description.toLowerCase();
        if (description.includes('locals') && description.includes('occasionally')) {
            reasons.push('locals visit occasionally');
        }
        if (description.includes('specific') && description.includes('time')) {
            reasons.push('locals prefer specific times');
        }
        if (description.includes('holiday') || description.includes('weekend')) {
            reasons.push('gets crowded during holidays and weekends');
        }
        if (placeInfo.bestTime) {
            reasons.push('has optimal visiting times for different audiences');
        }
        if (reasons.length === 0) {
            return placeInfo.description || 'Used by both tourists and locals at different times';
        }
        return `This place is mixed because ${reasons.join(', ')}.`;
    }
    generateLocalFavoriteReasoning(placeInfo) {
        const reasons = [];
        const description = placeInfo.description.toLowerCase();
        if (description.includes('locals') && (description.includes('popular') || description.includes('regular'))) {
            reasons.push('is popular with locals');
        }
        if (description.includes('normal') && description.includes('pric')) {
            reasons.push('has normal local pricing');
        }
        if (description.includes('quiet') || description.includes('peaceful')) {
            reasons.push('offers a quiet, peaceful environment');
        }
        if (description.includes('rarely') && description.includes('crowd')) {
            reasons.push('is rarely crowded');
        }
        if (description.includes('hidden') || description.includes('ignored') && description.includes('tourist')) {
            reasons.push('is overlooked by most tourists');
        }
        if (reasons.length === 0) {
            return placeInfo.description || 'Favored by locals for authentic experience';
        }
        return `This place ${reasons.join(', ')}.`;
    }
    calculateConfidence(placeInfo) {
        let confidence = 0.5; // Base confidence
        // Increase confidence based on available information
        if (placeInfo.description && placeInfo.description.length > 20) {
            confidence += 0.2;
        }
        if (placeInfo.bestTime) {
            confidence += 0.1;
        }
        if (placeInfo.culturalTips && placeInfo.culturalTips.length > 0) {
            confidence += 0.1;
        }
        if (placeInfo.localAlternative) {
            confidence += 0.1;
        }
        // Ensure confidence is between 0 and 1
        return Math.min(1.0, Math.max(0.0, confidence));
    }
    // Method to apply classification rules based on characteristics
    applyClassificationRules(characteristics) {
        const { crowdLevel, localUsage, pricingInflated } = characteristics;
        // Tourist trap: high crowds + inflated pricing + rare local usage
        if (crowdLevel === 'high' && pricingInflated && localUsage === 'rare') {
            return 'tourist_trap';
        }
        // Local favorite: regular local usage + normal pricing + low crowds
        if (localUsage === 'regular' && !pricingInflated && crowdLevel === 'low') {
            return 'local_favorite';
        }
        // Mixed: occasional local usage or medium crowds
        if (localUsage === 'occasional' || crowdLevel === 'medium') {
            return 'mixed';
        }
        // Default to mixed if unclear
        return 'mixed';
    }
    // Utility method for testing rule application
    testClassificationRules(characteristics) {
        return this.applyClassificationRules(characteristics);
    }
}
exports.ClassificationEngine = ClassificationEngine;
//# sourceMappingURL=ClassificationEngine.js.map