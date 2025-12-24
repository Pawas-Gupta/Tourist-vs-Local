import { QueryParser as IQueryParser, ParsedQuery } from '../types/interfaces';
export declare class QueryParser implements IQueryParser {
    private readonly knownPlaces;
    private readonly questionWords;
    private readonly placeInquiryPatterns;
    parseQuery(input: string): ParsedQuery;
    private normalizeInput;
    private extractPlaceName;
    private findDirectPlaceMatch;
    private extractFromPatterns;
    private findPartialPlaceMatch;
    private extractMainSubject;
    private preserveOriginalCase;
    private capitalizeWords;
    private determineQueryType;
    getKnownPlaces(): string[];
}
//# sourceMappingURL=QueryParser.d.ts.map