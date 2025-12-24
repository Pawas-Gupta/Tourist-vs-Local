import { WebController as IWebController, QueryRequest, QueryResponse, FormattedResponse } from '../types/interfaces';
import { QueryParser } from './QueryParser';
import { KnowledgeBase } from './KnowledgeBase';
import { ClassificationEngine } from './ClassificationEngine';
import { ResponseFormatter } from './ResponseFormatter';

export class WebController implements IWebController {
  private queryParser: QueryParser;
  private knowledgeBase: KnowledgeBase;
  private classificationEngine: ClassificationEngine;
  private responseFormatter: ResponseFormatter;

  constructor(productMdPath: string = 'product.md') {
    this.queryParser = new QueryParser();
    this.knowledgeBase = new KnowledgeBase(productMdPath);
    this.classificationEngine = new ClassificationEngine();
    this.responseFormatter = new ResponseFormatter();
  }

  async initialize(): Promise<void> {
    try {
      await this.knowledgeBase.loadKnowledgeBase();
    } catch (error) {
      console.warn('Failed to load knowledge base:', error);
      // Continue with empty knowledge base for graceful degradation
    }
  }

  async handleQuery(request: QueryRequest): Promise<QueryResponse> {
    try {
      // Parse the query
      const parsedQuery = this.queryParser.parseQuery(request.query);
      
      // Get place information from knowledge base
      const placeInfo = parsedQuery.placeName 
        ? this.knowledgeBase.getPlaceInfo(parsedQuery.placeName)
        : null;
      
      // Classify the place
      const classification = this.classificationEngine.classifyPlace(placeInfo || undefined as any);
      const verdict = this.classificationEngine.generateVerdict(classification);
      
      // Gather alternatives and cultural tips
      const alternatives = this.gatherAlternatives(placeInfo);
      const culturalTips = this.gatherCulturalTips(placeInfo);
      
      // Format the response
      const formattedResponse = this.responseFormatter.formatResponse(
        verdict,
        placeInfo,
        alternatives,
        culturalTips
      );
      
      return {
        success: true,
        response: formattedResponse
      };
      
    } catch (error) {
      return {
        success: false,
        response: this.getErrorResponse(),
        error: error instanceof Error ? error.message : 'Unknown error occurred'
      };
    }
  }

  private gatherAlternatives(placeInfo: any): string[] {
    const alternatives: string[] = [];
    
    if (placeInfo?.localAlternative) {
      alternatives.push(placeInfo.localAlternative);
    }
    
    return alternatives;
  }

  private gatherCulturalTips(placeInfo: any): string[] {
    if (placeInfo?.culturalTips && Array.isArray(placeInfo.culturalTips)) {
      return placeInfo.culturalTips;
    }
    
    // Fallback to general cultural tips from knowledge base
    return this.getGeneralCulturalTips();
  }

  private getGeneralCulturalTips(): string[] {
    return [
      'Dress modestly near monuments',
      'Be polite but firm with vendors',
      'Ask permission before photographing people'
    ];
  }

  private getErrorResponse(): FormattedResponse {
    return {
      verdict: 'Local Context Unknown ⚠️',
      localReality: 'An error occurred while processing your query. Please try again.',
      bestTimeToVisit: 'Local timing information not available.',
      localAlternative: 'No local alternative defined in product.md.',
      culturalBehaviorTips: 'Not available.'
    };
  }

  // Method to check if system is ready
  isReady(): boolean {
    return this.knowledgeBase.isLoaded();
  }

  // Method to get system status
  getStatus(): { loaded: boolean; placesCount: number } {
    return {
      loaded: this.knowledgeBase.isLoaded(),
      placesCount: this.knowledgeBase.getAllPlaces().length
    };
  }
}