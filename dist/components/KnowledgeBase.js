"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.KnowledgeBase = void 0;
const fs = __importStar(require("fs"));
class KnowledgeBase {
    constructor(productMdPath = 'product.md') {
        this.places = new Map();
        this.loaded = false;
        this.productMdPath = productMdPath;
    }
    async loadKnowledgeBase() {
        try {
            if (!fs.existsSync(this.productMdPath)) {
                throw new Error(`Knowledge base file not found: ${this.productMdPath}`);
            }
            const content = fs.readFileSync(this.productMdPath, 'utf-8');
            this.parseProductMd(content);
            this.loaded = true;
        }
        catch (error) {
            console.error('Failed to load knowledge base:', error);
            this.loaded = false;
            throw error;
        }
    }
    parseProductMd(content) {
        this.places.clear();
        // Parse Tourist Traps
        this.extractPlaces(content, '## 3. Tourist Traps', 'tourist_trap');
        // Parse Mixed Places
        this.extractPlaces(content, '## 4. Mixed Places', 'mixed');
        // Parse Local Favorites
        this.extractPlaces(content, '## 5. Local Favorites', 'local_favorite');
    }
    extractPlaces(content, sectionHeader, category) {
        const sectionStart = content.indexOf(sectionHeader);
        if (sectionStart === -1)
            return;
        const nextSectionStart = content.indexOf('\n## ', sectionStart + 1);
        const sectionContent = nextSectionStart === -1
            ? content.substring(sectionStart)
            : content.substring(sectionStart, nextSectionStart);
        // Extract place entries (### headers)
        const placeMatches = sectionContent.match(/### [❌⚠️✅] (.+?)(?=\n### |$)/gs);
        if (placeMatches) {
            for (const placeMatch of placeMatches) {
                const place = this.parsePlaceEntry(placeMatch, category);
                if (place) {
                    // Store with normalized name as key
                    const normalizedName = this.normalizeName(place.name);
                    this.places.set(normalizedName, place);
                    // Also store with aliases for better matching
                    const aliases = this.extractAliases(place.name);
                    for (const alias of aliases) {
                        this.places.set(this.normalizeName(alias), place);
                    }
                }
            }
        }
    }
    parsePlaceEntry(entry, category) {
        // Extract place name from header
        const nameMatch = entry.match(/### [❌⚠️✅] (.+)/);
        if (!nameMatch)
            return null;
        const name = nameMatch[1].trim();
        // Extract description (bullet points after header)
        const descriptionLines = [];
        const lines = entry.split('\n');
        let inDescription = false;
        let bestTime = '';
        let localAlternative = '';
        const culturalTips = [];
        for (const line of lines) {
            const trimmedLine = line.trim();
            if (trimmedLine.startsWith('### ')) {
                inDescription = true;
                continue;
            }
            if (inDescription && trimmedLine.startsWith('- ')) {
                descriptionLines.push(trimmedLine.substring(2));
            }
            // Extract timing information
            if (trimmedLine.includes('Best time:') || trimmedLine.includes('best before')) {
                bestTime = trimmedLine;
            }
            // Extract local alternatives
            if (trimmedLine.includes('prefer') && trimmedLine.includes('instead')) {
                localAlternative = trimmedLine;
            }
        }
        // Extract cultural tips from general sections
        this.extractCulturalTips(entry, culturalTips);
        return {
            name,
            category,
            description: descriptionLines.join('. '),
            bestTime: bestTime || undefined,
            localAlternative: localAlternative || undefined,
            culturalTips
        };
    }
    extractCulturalTips(entry, tips) {
        // Extract tips from Local Reality sections
        const localRealityMatch = entry.match(/\*\*Local Reality\*\*(.*?)(?=\n\n|\n---|\n###|$)/s);
        if (localRealityMatch) {
            const realityContent = localRealityMatch[1];
            const tipLines = realityContent.split('\n').filter(line => line.trim().startsWith('- '));
            for (const tip of tipLines) {
                tips.push(tip.trim().substring(2));
            }
        }
    }
    extractAliases(placeName) {
        const aliases = [];
        // Handle time-specific variations like "Mehtab Bagh (Sunset Only)"
        const timeVariationMatch = placeName.match(/(.+?)\s*\((.+?)\)/);
        if (timeVariationMatch) {
            aliases.push(timeVariationMatch[1].trim());
        }
        // Add common variations
        aliases.push(placeName);
        return aliases;
    }
    normalizeName(name) {
        return name.toLowerCase()
            .replace(/[^\w\s]/g, '') // Remove punctuation
            .replace(/\s+/g, ' ') // Normalize whitespace
            .trim();
    }
    getPlaceInfo(placeName) {
        if (!placeName || !placeName.trim()) {
            return null;
        }
        const normalizedName = this.normalizeName(placeName);
        // Direct match
        const directMatch = this.places.get(normalizedName);
        if (directMatch)
            return directMatch;
        // Partial match - check if any stored place name contains the query
        for (const [storedName, placeInfo] of this.places) {
            if (storedName.includes(normalizedName) || normalizedName.includes(storedName)) {
                return placeInfo;
            }
        }
        return null;
    }
    getAllPlaces() {
        const uniquePlaces = new Map();
        for (const place of this.places.values()) {
            uniquePlaces.set(place.name, place);
        }
        return Array.from(uniquePlaces.values());
    }
    isLoaded() {
        return this.loaded;
    }
    // Method to handle missing or corrupted database
    handleDatabaseError() {
        this.loaded = false;
        this.places.clear();
    }
}
exports.KnowledgeBase = KnowledgeBase;
//# sourceMappingURL=KnowledgeBase.js.map