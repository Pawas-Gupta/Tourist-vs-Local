import * as fs from 'fs';
import * as path from 'path';
import { KnowledgeBase as IKnowledgeBase, PlaceInfo } from '../types/interfaces';

export class KnowledgeBase implements IKnowledgeBase {
  private places: Map<string, PlaceInfo> = new Map();
  private loaded: boolean = false;
  private productMdPath: string;

  constructor(productMdPath: string = 'product.md') {
    this.productMdPath = productMdPath;
  }

  async loadKnowledgeBase(): Promise<void> {
    try {
      if (!fs.existsSync(this.productMdPath)) {
        throw new Error(`Knowledge base file not found: ${this.productMdPath}`);
      }

      const content = fs.readFileSync(this.productMdPath, 'utf-8');
      this.parseProductMd(content);
      this.loaded = true;
    } catch (error) {
      console.error('Failed to load knowledge base:', error);
      this.loaded = false;
      throw error;
    }
  }

  private parseProductMd(content: string): void {
    this.places.clear();
    
    // Parse Tourist Traps
    this.extractPlaces(content, '## 3. Tourist Traps', 'tourist_trap');
    
    // Parse Mixed Places
    this.extractPlaces(content, '## 4. Mixed Places', 'mixed');
    
    // Parse Local Favorites
    this.extractPlaces(content, '## 5. Local Favorites', 'local_favorite');
  }

  private extractPlaces(content: string, sectionHeader: string, category: 'tourist_trap' | 'mixed' | 'local_favorite'): void {
    const sectionStart = content.indexOf(sectionHeader);
    if (sectionStart === -1) return;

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

  private parsePlaceEntry(entry: string, category: 'tourist_trap' | 'mixed' | 'local_favorite'): PlaceInfo | null {
    // Extract place name from header
    const nameMatch = entry.match(/### [❌⚠️✅] (.+)/);
    if (!nameMatch) return null;

    const name = nameMatch[1].trim();
    
    // Extract description (bullet points after header)
    const descriptionLines: string[] = [];
    const lines = entry.split('\n');
    let inDescription = false;
    let bestTime = '';
    let localAlternative = '';
    const culturalTips: string[] = [];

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

  private extractCulturalTips(entry: string, tips: string[]): void {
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

  private extractAliases(placeName: string): string[] {
    const aliases: string[] = [];
    
    // Handle time-specific variations like "Mehtab Bagh (Sunset Only)"
    const timeVariationMatch = placeName.match(/(.+?)\s*\((.+?)\)/);
    if (timeVariationMatch) {
      aliases.push(timeVariationMatch[1].trim());
    }
    
    // Add common variations
    aliases.push(placeName);
    
    return aliases;
  }

  private normalizeName(name: string): string {
    return name.toLowerCase()
      .replace(/[^\w\s]/g, '') // Remove punctuation
      .replace(/\s+/g, ' ')    // Normalize whitespace
      .trim();
  }

  getPlaceInfo(placeName: string): PlaceInfo | null {
    if (!placeName || !placeName.trim()) {
      return null;
    }
    
    const normalizedName = this.normalizeName(placeName);
    
    // Direct match
    const directMatch = this.places.get(normalizedName);
    if (directMatch) return directMatch;
    
    // Partial match - check if any stored place name contains the query
    for (const [storedName, placeInfo] of this.places) {
      if (storedName.includes(normalizedName) || normalizedName.includes(storedName)) {
        return placeInfo;
      }
    }
    
    return null;
  }

  getAllPlaces(): PlaceInfo[] {
    const uniquePlaces = new Map<string, PlaceInfo>();
    
    for (const place of this.places.values()) {
      uniquePlaces.set(place.name, place);
    }
    
    return Array.from(uniquePlaces.values());
  }

  isLoaded(): boolean {
    return this.loaded;
  }

  // Method to handle missing or corrupted database
  handleDatabaseError(): void {
    this.loaded = false;
    this.places.clear();
  }
}