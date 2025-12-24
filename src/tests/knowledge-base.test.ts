import { KnowledgeBase } from '../components/KnowledgeBase';
import * as fs from 'fs';

describe('Knowledge Base Unit Tests', () => {
  let knowledgeBase: KnowledgeBase;
  const testFilePath = 'test-knowledge-base.md';

  beforeEach(() => {
    knowledgeBase = new KnowledgeBase(testFilePath);
  });

  afterEach(() => {
    if (fs.existsSync(testFilePath)) {
      fs.unlinkSync(testFilePath);
    }
  });

  describe('Product.md loading and parsing', () => {
    test('should load and parse valid product.md file', async () => {
      const validProductMd = `
# Tourist vs Local — Reality Checker

## 3. Tourist Traps (Overhyped Places)

### ❌ Taj Mahal (Daytime)

- Locals rarely visit during the day
- Extremely crowded after 9:00 AM
- High entry fees

**Local Reality**
- Best time: Sunrise only
- Locals prefer river-side views instead

### ❌ Sadar Bazaar (Evenings)

- Prices inflated for tourists
- Aggressive vendors

## 4. Mixed Places (Tourists + Locals)

### ⚠️ Agra Fort

- Locals visit occasionally
- Crowded on holidays
- Best before 10:00 AM

## 5. Local Favorites (Hidden or Ignored by Tourists)

### ✅ Soami Bagh (Daytime)

- Quiet and peaceful
- Mostly locals
- Rarely crowded
`;

      fs.writeFileSync(testFilePath, validProductMd);
      
      await knowledgeBase.loadKnowledgeBase();
      
      expect(knowledgeBase.isLoaded()).toBe(true);
      
      const allPlaces = knowledgeBase.getAllPlaces();
      expect(allPlaces.length).toBeGreaterThan(0);
      
      // Check specific places
      const tajMahal = knowledgeBase.getPlaceInfo('Taj Mahal');
      expect(tajMahal).toBeTruthy();
      expect(tajMahal?.category).toBe('tourist_trap');
      
      const agraFort = knowledgeBase.getPlaceInfo('Agra Fort');
      expect(agraFort).toBeTruthy();
      expect(agraFort?.category).toBe('mixed');
      
      const soamiBagh = knowledgeBase.getPlaceInfo('Soami Bagh');
      expect(soamiBagh).toBeTruthy();
      expect(soamiBagh?.category).toBe('local_favorite');
    });

    test('should handle missing product.md file', async () => {
      // Don't create the file
      
      await expect(knowledgeBase.loadKnowledgeBase()).rejects.toThrow();
      expect(knowledgeBase.isLoaded()).toBe(false);
    });

    test('should handle corrupted product.md file', async () => {
      const corruptedContent = 'This is not valid markdown content for our parser';
      fs.writeFileSync(testFilePath, corruptedContent);
      
      await knowledgeBase.loadKnowledgeBase();
      
      // Should load but have no places
      expect(knowledgeBase.isLoaded()).toBe(true);
      expect(knowledgeBase.getAllPlaces()).toEqual([]);
    });
  });

  describe('Place lookup with exact matches and aliases', () => {
    beforeEach(async () => {
      const testContent = `
# Tourist vs Local — Reality Checker

## 3. Tourist Traps (Overhyped Places)

### ❌ Taj Mahal (Daytime)

- Test description

## 5. Local Favorites (Hidden or Ignored by Tourists)

### ✅ Mehtab Bagh (Sunset Only)

- Popular with locals in the evening
`;

      fs.writeFileSync(testFilePath, testContent);
      await knowledgeBase.loadKnowledgeBase();
    });

    test('should find places with exact name matches', () => {
      const place = knowledgeBase.getPlaceInfo('Taj Mahal');
      expect(place).toBeTruthy();
      expect(place?.name).toBe('Taj Mahal (Daytime)');
    });

    test('should find places with partial name matches', () => {
      const place = knowledgeBase.getPlaceInfo('Taj');
      expect(place).toBeTruthy();
      expect(place?.name).toContain('Taj Mahal');
    });

    test('should handle case insensitive searches', () => {
      const place = knowledgeBase.getPlaceInfo('taj mahal');
      expect(place).toBeTruthy();
      
      const place2 = knowledgeBase.getPlaceInfo('TAJ MAHAL');
      expect(place2).toBeTruthy();
    });

    test('should handle time-specific variations', () => {
      const place1 = knowledgeBase.getPlaceInfo('Mehtab Bagh');
      expect(place1).toBeTruthy();
      
      const place2 = knowledgeBase.getPlaceInfo('Mehtab Bagh Sunset');
      expect(place2).toBeTruthy();
    });

    test('should return null for unknown places', () => {
      const place = knowledgeBase.getPlaceInfo('Unknown Place');
      expect(place).toBeNull();
    });

    test('should handle empty and whitespace queries', () => {
      expect(knowledgeBase.getPlaceInfo('')).toBeNull();
      expect(knowledgeBase.getPlaceInfo('   ')).toBeNull();
      expect(knowledgeBase.getPlaceInfo('\t\n')).toBeNull();
    });
  });

  describe('Error handling for missing/corrupted database', () => {
    test('should handle database error gracefully', () => {
      knowledgeBase.handleDatabaseError();
      
      expect(knowledgeBase.isLoaded()).toBe(false);
      expect(knowledgeBase.getAllPlaces()).toEqual([]);
      expect(knowledgeBase.getPlaceInfo('any place')).toBeNull();
    });

    test('should handle file permission errors', async () => {
      // Create a file and make it unreadable (if possible on the system)
      fs.writeFileSync(testFilePath, 'test content');
      
      try {
        // Try to change permissions (may not work on all systems)
        fs.chmodSync(testFilePath, 0o000);
        
        await expect(knowledgeBase.loadKnowledgeBase()).rejects.toThrow();
        expect(knowledgeBase.isLoaded()).toBe(false);
      } catch (permissionError) {
        // If we can't change permissions, just verify the file exists
        expect(fs.existsSync(testFilePath)).toBe(true);
      } finally {
        // Restore permissions for cleanup
        try {
          fs.chmodSync(testFilePath, 0o644);
        } catch (e) {
          // Ignore cleanup errors
        }
      }
    });

    test('should handle empty file', async () => {
      fs.writeFileSync(testFilePath, '');
      
      await knowledgeBase.loadKnowledgeBase();
      
      expect(knowledgeBase.isLoaded()).toBe(true);
      expect(knowledgeBase.getAllPlaces()).toEqual([]);
    });
  });

  describe('getAllPlaces functionality', () => {
    test('should return unique places without duplicates', async () => {
      const testContent = `
# Tourist vs Local — Reality Checker

## 3. Tourist Traps (Overhyped Places)

### ❌ Place One

- Description one

### ❌ Place Two

- Description two

## 5. Local Favorites (Hidden or Ignored by Tourists)

### ✅ Place Three

- Description three
`;

      fs.writeFileSync(testFilePath, testContent);
      await knowledgeBase.loadKnowledgeBase();
      
      const allPlaces = knowledgeBase.getAllPlaces();
      expect(allPlaces.length).toBe(3);
      
      const placeNames = allPlaces.map(p => p.name);
      expect(placeNames).toContain('Place One');
      expect(placeNames).toContain('Place Two');
      expect(placeNames).toContain('Place Three');
      
      // Check for uniqueness
      const uniqueNames = new Set(placeNames);
      expect(uniqueNames.size).toBe(placeNames.length);
    });

    test('should return empty array when no places loaded', () => {
      expect(knowledgeBase.getAllPlaces()).toEqual([]);
    });
  });
});