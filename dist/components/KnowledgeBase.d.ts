import { KnowledgeBase as IKnowledgeBase, PlaceInfo } from '../types/interfaces';
export declare class KnowledgeBase implements IKnowledgeBase {
    private places;
    private loaded;
    private productMdPath;
    constructor(productMdPath?: string);
    loadKnowledgeBase(): Promise<void>;
    private parseProductMd;
    private extractPlaces;
    private parsePlaceEntry;
    private extractCulturalTips;
    private extractAliases;
    private normalizeName;
    getPlaceInfo(placeName: string): PlaceInfo | null;
    getAllPlaces(): PlaceInfo[];
    isLoaded(): boolean;
    handleDatabaseError(): void;
}
//# sourceMappingURL=KnowledgeBase.d.ts.map