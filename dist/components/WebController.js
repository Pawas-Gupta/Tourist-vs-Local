"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.WebController = void 0;
const QueryParser_1 = require("./QueryParser");
const KnowledgeBase_1 = require("./KnowledgeBase");
const ClassificationEngine_1 = require("./ClassificationEngine");
const ResponseFormatter_1 = require("./ResponseFormatter");
class WebController {
    constructor(productMdPath = 'product.md') {
        this.queryParser = new QueryParser_1.QueryParser();
        this.knowledgeBase = new KnowledgeBase_1.KnowledgeBase(productMdPath);
        this.classificationEngine = new ClassificationEngine_1.ClassificationEngine();
        this.responseFormatter = new ResponseFormatter_1.ResponseFormatter();
    }
    async initialize() {
        try {
            await this.knowledgeBase.loadKnowledgeBase();
        }
        catch (error) {
            console.warn('Failed to load knowledge base:', error);
            // Continue with empty knowledge base for graceful degradation
        }
    }
    async handleQuery(request) {
        try {
            // Parse the query
            const parsedQuery = this.queryParser.parseQuery(request.query);
            // Get place information from knowledge base
            const placeInfo = parsedQuery.placeName
                ? this.knowledgeBase.getPlaceInfo(parsedQuery.placeName)
                : null;
            // Classify the place
            const classification = this.classificationEngine.classifyPlace(placeInfo || undefined);
            const verdict = this.classificationEngine.generateVerdict(classification);
            // Gather alternatives and cultural tips
            const alternatives = this.gatherAlternatives(placeInfo);
            const culturalTips = this.gatherCulturalTips(placeInfo);
            // Format the response
            const formattedResponse = this.responseFormatter.formatResponse(verdict, placeInfo, alternatives, culturalTips);
            return {
                success: true,
                response: formattedResponse
            };
        }
        catch (error) {
            return {
                success: false,
                response: this.getErrorResponse(),
                error: error instanceof Error ? error.message : 'Unknown error occurred'
            };
        }
    }
    gatherAlternatives(placeInfo) {
        const alternatives = [];
        if (placeInfo?.localAlternative) {
            alternatives.push(placeInfo.localAlternative);
        }
        return alternatives;
    }
    gatherCulturalTips(placeInfo) {
        if (placeInfo?.culturalTips && Array.isArray(placeInfo.culturalTips)) {
            return placeInfo.culturalTips;
        }
        // Fallback to general cultural tips from knowledge base
        return this.getGeneralCulturalTips();
    }
    getGeneralCulturalTips() {
        return [
            'Dress modestly near monuments',
            'Be polite but firm with vendors',
            'Ask permission before photographing people'
        ];
    }
    getErrorResponse() {
        return {
            verdict: 'Local Context Unknown ⚠️',
            localReality: 'An error occurred while processing your query. Please try again.',
            bestTimeToVisit: 'Local timing information not available.',
            localAlternative: 'No local alternative defined in product.md.',
            culturalBehaviorTips: 'Not available.'
        };
    }
    // Method to check if system is ready
    isReady() {
        return this.knowledgeBase.isLoaded();
    }
    // Method to get system status
    getStatus() {
        return {
            loaded: this.knowledgeBase.isLoaded(),
            placesCount: this.knowledgeBase.getAllPlaces().length
        };
    }
}
exports.WebController = WebController;
//# sourceMappingURL=WebController.js.map