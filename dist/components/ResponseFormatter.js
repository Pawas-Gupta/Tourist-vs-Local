"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ResponseFormatter = void 0;
class ResponseFormatter {
    formatResponse(verdict, placeInfo, alternatives, culturalTips) {
        return {
            verdict: this.formatVerdict(verdict),
            localReality: this.formatLocalReality(verdict.reasoning),
            bestTimeToVisit: this.formatBestTimeToVisit(placeInfo),
            localAlternative: this.formatLocalAlternative(verdict.category, alternatives, placeInfo),
            culturalBehaviorTips: this.formatCulturalTips(culturalTips)
        };
    }
    formatVerdict(verdict) {
        return `${verdict.category} ${verdict.emoji}`;
    }
    formatLocalReality(reasoning) {
        if (!reasoning || reasoning.trim().length === 0) {
            return 'No local context information available.';
        }
        return reasoning;
    }
    formatBestTimeToVisit(placeInfo) {
        if (!placeInfo) {
            return 'Local timing information not available.';
        }
        if (placeInfo.bestTime) {
            return placeInfo.bestTime;
        }
        // Try to extract timing from description
        const description = placeInfo.description.toLowerCase();
        if (description.includes('sunrise') || description.includes('early morning')) {
            return 'Early morning/Sunrise';
        }
        if (description.includes('sunset') || description.includes('evening')) {
            return 'Evening/Sunset';
        }
        if (description.includes('before 10') || description.includes('morning')) {
            return 'Morning (before 10 AM)';
        }
        if (description.includes('avoid afternoon') || description.includes('not midday')) {
            return 'Avoid afternoons';
        }
        return 'Local timing information not available.';
    }
    formatLocalAlternative(verdictCategory, alternatives, placeInfo) {
        // Tourist traps must have alternatives
        if (verdictCategory === 'Tourist Trap') {
            if (alternatives.length > 0) {
                return alternatives[0];
            }
            if (placeInfo?.localAlternative) {
                return placeInfo.localAlternative;
            }
            return 'No local alternative defined in product.md.';
        }
        // Mixed and Local Favorite places may have alternatives
        if (alternatives.length > 0) {
            return alternatives[0];
        }
        if (placeInfo?.localAlternative) {
            return placeInfo.localAlternative;
        }
        return 'No local alternative defined in product.md.';
    }
    formatCulturalTips(culturalTips) {
        if (!culturalTips || culturalTips.length === 0) {
            return 'Not available.';
        }
        // Limit to 1-3 tips as per requirements
        const limitedTips = culturalTips.slice(0, 3);
        if (limitedTips.length === 1) {
            return limitedTips[0];
        }
        // Format multiple tips as a list
        return limitedTips.map((tip, index) => `${index + 1}. ${tip}`).join('\n');
    }
    // Utility method to ensure consistent section headers
    formatFullResponse(verdict, placeInfo, alternatives, culturalTips) {
        const response = this.formatResponse(verdict, placeInfo, alternatives, culturalTips);
        return `### Verdict
${response.verdict}

### Local Reality
${response.localReality}

### Best Time to Visit
${response.bestTimeToVisit}

### Local Alternative
${response.localAlternative}

### Cultural & Behavior Tips
${response.culturalBehaviorTips}`;
    }
    // Method to validate response format consistency
    validateResponseFormat(response) {
        // Check that all required sections are present
        const requiredSections = ['verdict', 'localReality', 'bestTimeToVisit', 'localAlternative', 'culturalBehaviorTips'];
        for (const section of requiredSections) {
            if (!(section in response)) {
                return false;
            }
            const value = response[section];
            if (typeof value !== 'string' || value.length === 0) {
                return false;
            }
        }
        // Check verdict format (should contain emoji)
        const verdictEmojis = ['❌', '⚠️', '✅'];
        const hasEmoji = verdictEmojis.some(emoji => response.verdict.includes(emoji));
        if (!hasEmoji) {
            return false;
        }
        return true;
    }
    // Method to handle fallback messages consistently
    getFallbackMessage(section) {
        switch (section) {
            case 'timing':
                return 'Local timing information not available.';
            case 'alternative':
                return 'No local alternative defined in product.md.';
            case 'cultural':
                return 'Not available.';
            default:
                return 'Information not available.';
        }
    }
    // Method to extract timing information from various sources
    extractTimingInfo(placeInfo) {
        // Priority order: bestTime -> worstTime (negated) -> description analysis
        if (placeInfo.bestTime) {
            return placeInfo.bestTime;
        }
        if (placeInfo.worstTime) {
            return `Avoid: ${placeInfo.worstTime}`;
        }
        // Analyze description for timing clues
        const description = placeInfo.description.toLowerCase();
        const timingClues = [
            { pattern: /sunrise|early morning|dawn/, suggestion: 'Early morning/Sunrise' },
            { pattern: /sunset|evening|dusk/, suggestion: 'Evening/Sunset' },
            { pattern: /before 10|morning/, suggestion: 'Morning (before 10 AM)' },
            { pattern: /avoid afternoon|not midday|hot/, suggestion: 'Avoid afternoons due to heat' },
            { pattern: /holiday|weekend/, suggestion: 'Avoid holidays and weekends' }
        ];
        for (const clue of timingClues) {
            if (clue.pattern.test(description)) {
                return clue.suggestion;
            }
        }
        return this.getFallbackMessage('timing');
    }
    // Method to format cultural tips with proper numbering and length limits
    formatCulturalTipsAdvanced(tips, maxTips = 3) {
        if (!tips || tips.length === 0) {
            return this.getFallbackMessage('cultural');
        }
        // Filter out empty or very short tips
        const validTips = tips.filter(tip => tip && tip.trim().length > 5);
        if (validTips.length === 0) {
            return this.getFallbackMessage('cultural');
        }
        // Limit to specified number of tips
        const limitedTips = validTips.slice(0, maxTips);
        if (limitedTips.length === 1) {
            return limitedTips[0];
        }
        // Format as numbered list
        return limitedTips
            .map((tip, index) => `${index + 1}. ${tip.trim()}`)
            .join('\n');
    }
}
exports.ResponseFormatter = ResponseFormatter;
//# sourceMappingURL=ResponseFormatter.js.map