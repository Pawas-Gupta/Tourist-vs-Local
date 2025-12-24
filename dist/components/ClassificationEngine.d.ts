import { ClassificationEngine as IClassificationEngine, Classification, Verdict, PlaceInfo } from '../types/interfaces';
export declare class ClassificationEngine implements IClassificationEngine {
    classifyPlace(placeInfo: PlaceInfo): Classification;
    generateVerdict(classification: Classification): Verdict;
    private generateReasoning;
    private generateTouristTrapReasoning;
    private generateMixedReasoning;
    private generateLocalFavoriteReasoning;
    private calculateConfidence;
    private applyClassificationRules;
    testClassificationRules(characteristics: {
        crowdLevel?: 'low' | 'medium' | 'high';
        localUsage?: 'rare' | 'occasional' | 'regular';
        pricingInflated?: boolean;
    }): 'tourist_trap' | 'mixed' | 'local_favorite';
}
//# sourceMappingURL=ClassificationEngine.d.ts.map