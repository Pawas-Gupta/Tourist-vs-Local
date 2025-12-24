export interface QueryParser {
    parseQuery(input: string): ParsedQuery;
}
export interface ParsedQuery {
    placeName: string | null;
    queryType: 'place_inquiry' | 'general_question' | 'unknown';
    originalInput: string;
}
export interface KnowledgeBase {
    getPlaceInfo(placeName: string): PlaceInfo | null;
    getAllPlaces(): PlaceInfo[];
    isLoaded(): boolean;
}
export interface PlaceInfo {
    name: string;
    category: 'tourist_trap' | 'mixed' | 'local_favorite';
    description: string;
    bestTime?: string;
    worstTime?: string;
    localAlternative?: string;
    culturalTips: string[];
    pricingNotes?: string;
}
export interface ClassificationEngine {
    classifyPlace(placeInfo: PlaceInfo): Classification;
    generateVerdict(classification: Classification): Verdict;
}
export interface Classification {
    category: 'tourist_trap' | 'mixed' | 'local_favorite' | 'unknown';
    reasoning: string;
    confidence: number;
}
export interface Verdict {
    category: string;
    emoji: string;
    reasoning: string;
}
export interface ResponseFormatter {
    formatResponse(verdict: Verdict, placeInfo: PlaceInfo | null, alternatives: string[], culturalTips: string[]): FormattedResponse;
}
export interface FormattedResponse {
    verdict: string;
    localReality: string;
    bestTimeToVisit: string;
    localAlternative: string;
    culturalBehaviorTips: string;
}
export interface WebController {
    handleQuery(request: QueryRequest): Promise<QueryResponse>;
}
export interface QueryRequest {
    query: string;
    timestamp: Date;
}
export interface QueryResponse {
    success: boolean;
    response: FormattedResponse;
    error?: string;
}
//# sourceMappingURL=interfaces.d.ts.map