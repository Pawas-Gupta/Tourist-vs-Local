import { ResponseFormatter as IResponseFormatter, FormattedResponse, Verdict, PlaceInfo } from '../types/interfaces';
export declare class ResponseFormatter implements IResponseFormatter {
    formatResponse(verdict: Verdict, placeInfo: PlaceInfo | null, alternatives: string[], culturalTips: string[]): FormattedResponse;
    private formatVerdict;
    private formatLocalReality;
    private formatBestTimeToVisit;
    private formatLocalAlternative;
    private formatCulturalTips;
    formatFullResponse(verdict: Verdict, placeInfo: PlaceInfo | null, alternatives: string[], culturalTips: string[]): string;
    validateResponseFormat(response: FormattedResponse): boolean;
    private getFallbackMessage;
    private extractTimingInfo;
    private formatCulturalTipsAdvanced;
}
//# sourceMappingURL=ResponseFormatter.d.ts.map