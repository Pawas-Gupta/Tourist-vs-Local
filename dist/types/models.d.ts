export type PlaceCategory = 'tourist_trap' | 'mixed' | 'local_favorite';
export interface Place {
    id: string;
    name: string;
    aliases: string[];
    category: PlaceCategory;
    description: string;
    localReality: string;
    timing: {
        bestTime?: string;
        worstTime?: string;
        localPreference?: string;
    };
    pricing: {
        touristPrice?: string;
        localPrice?: string;
        bargainingExpected: boolean;
    };
    alternatives: string[];
    culturalTips: string[];
    crowdLevel: 'low' | 'medium' | 'high';
    localUsage: 'rare' | 'occasional' | 'regular';
}
export interface LocalKnowledge {
    cityContext: {
        name: string;
        region: string;
        identity: string[];
    };
    classificationRules: {
        touristTrap: string[];
        mixed: string[];
        localFavorite: string[];
    };
    places: Place[];
    generalTips: {
        cultural: string[];
        behavioral: string[];
        timing: string[];
        pricing: string[];
    };
}
export interface SystemResponse {
    verdict: {
        category: PlaceCategory | 'unknown';
        display: string;
        emoji: string;
    };
    sections: {
        localReality: string;
        bestTimeToVisit: string;
        localAlternative: string;
        culturalBehaviorTips: string[];
    };
    metadata: {
        queryProcessed: string;
        knowledgeSource: 'product.md' | 'unknown';
        timestamp: Date;
    };
}
//# sourceMappingURL=models.d.ts.map