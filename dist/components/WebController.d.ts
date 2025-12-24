import { WebController as IWebController, QueryRequest, QueryResponse } from '../types/interfaces';
export declare class WebController implements IWebController {
    private queryParser;
    private knowledgeBase;
    private classificationEngine;
    private responseFormatter;
    constructor(productMdPath?: string);
    initialize(): Promise<void>;
    handleQuery(request: QueryRequest): Promise<QueryResponse>;
    private gatherAlternatives;
    private gatherCulturalTips;
    private getGeneralCulturalTips;
    private getErrorResponse;
    isReady(): boolean;
    getStatus(): {
        loaded: boolean;
        placesCount: number;
    };
}
//# sourceMappingURL=WebController.d.ts.map