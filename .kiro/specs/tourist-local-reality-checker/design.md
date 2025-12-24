# Design Document: Tourist vs Local — Reality Checker

## Overview

The Tourist vs Local — Reality Checker is a web-based application that provides authentic local insights about places in Agra, India. The system processes user queries about locations and provides structured responses with local classifications, timing advice, alternatives, and cultural tips. The core intelligence comes exclusively from a curated local knowledge database (product.md) to ensure authentic, locally-sourced recommendations.

## Architecture

The system follows a simple client-server architecture with a focus on text processing and knowledge retrieval:

```
┌─────────────────┐    HTTP Request    ┌─────────────────┐
│   Web Client    │ ──────────────────► │   Web Server    │
│                 │                     │                 │
│ - Input Field   │ ◄────────────────── │ - Query Parser  │
│ - Response UI   │    JSON Response    │ - Classifier    │
└─────────────────┘                     │ - Formatter     │
                                        └─────────────────┘
                                                 │
                                                 ▼
                                        ┌─────────────────┐
                                        │ Knowledge Base  │
                                        │   (product.md)  │
                                        └─────────────────┘
```

### Key Architectural Principles

1. **Single Source of Truth**: All local knowledge comes from product.md
2. **Stateless Processing**: Each query is processed independently
3. **Structured Output**: Consistent response format for UI rendering
4. **Fail-Safe Behavior**: Graceful handling of unknown places

## Components and Interfaces

### 1. Query Parser
**Purpose**: Extract place names and intent from user input
**Interface**:
```typescript
interface QueryParser {
  parseQuery(input: string): ParsedQuery
}

interface ParsedQuery {
  placeName: string | null
  queryType: 'place_inquiry' | 'general_question' | 'unknown'
  originalInput: string
}
```

### 2. Knowledge Base Manager
**Purpose**: Load and query the local knowledge database
**Interface**:
```typescript
interface KnowledgeBase {
  getPlaceInfo(placeName: string): PlaceInfo | null
  getAllPlaces(): PlaceInfo[]
  isLoaded(): boolean
}

interface PlaceInfo {
  name: string
  category: 'tourist_trap' | 'mixed' | 'local_favorite'
  description: string
  bestTime?: string
  worstTime?: string
  localAlternative?: string
  culturalTips: string[]
  pricingNotes?: string
}
```

### 3. Classification Engine
**Purpose**: Apply local rules to classify places and generate verdicts
**Interface**:
```typescript
interface ClassificationEngine {
  classifyPlace(placeInfo: PlaceInfo): Classification
  generateVerdict(classification: Classification): Verdict
}

interface Classification {
  category: 'tourist_trap' | 'mixed' | 'local_favorite' | 'unknown'
  reasoning: string
  confidence: number
}

interface Verdict {
  category: string
  emoji: string
  reasoning: string
}
```

### 4. Response Formatter
**Purpose**: Generate structured responses in the mandatory format
**Interface**:
```typescript
interface ResponseFormatter {
  formatResponse(
    verdict: Verdict,
    placeInfo: PlaceInfo | null,
    alternatives: string[],
    culturalTips: string[]
  ): FormattedResponse
}

interface FormattedResponse {
  verdict: string
  localReality: string
  bestTimeToVisit: string
  localAlternative: string
  culturalBehaviorTips: string
}
```

### 5. Web Interface Controller
**Purpose**: Handle HTTP requests and coordinate components
**Interface**:
```typescript
interface WebController {
  handleQuery(request: QueryRequest): Promise<QueryResponse>
}

interface QueryRequest {
  query: string
  timestamp: Date
}

interface QueryResponse {
  success: boolean
  response: FormattedResponse
  error?: string
}
```

## Data Models

### Place Information Model
```typescript
type PlaceCategory = 'tourist_trap' | 'mixed' | 'local_favorite'

interface Place {
  id: string
  name: string
  aliases: string[]
  category: PlaceCategory
  description: string
  localReality: string
  timing: {
    bestTime?: string
    worstTime?: string
    localPreference?: string
  }
  pricing: {
    touristPrice?: string
    localPrice?: string
    bargainingExpected: boolean
  }
  alternatives: string[]
  culturalTips: string[]
  crowdLevel: 'low' | 'medium' | 'high'
  localUsage: 'rare' | 'occasional' | 'regular'
}
```

### Knowledge Base Schema
```typescript
interface LocalKnowledge {
  cityContext: {
    name: string
    region: string
    identity: string[]
  }
  classificationRules: {
    touristTrap: string[]
    mixed: string[]
    localFavorite: string[]
  }
  places: Place[]
  generalTips: {
    cultural: string[]
    behavioral: string[]
    timing: string[]
    pricing: string[]
  }
}
```

### Response Model
```typescript
interface SystemResponse {
  verdict: {
    category: PlaceCategory | 'unknown'
    display: string
    emoji: string
  }
  sections: {
    localReality: string
    bestTimeToVisit: string
    localAlternative: string
    culturalBehaviorTips: string[]
  }
  metadata: {
    queryProcessed: string
    knowledgeSource: 'product.md' | 'unknown'
    timestamp: Date
  }
}
```
## Co
rrectness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system-essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property Reflection

After analyzing all acceptance criteria, several properties can be consolidated to eliminate redundancy:

- Properties about database-only sourcing (2.5, 3.5, 5.5, 6.1, 6.3, 6.4) can be combined into one comprehensive property
- Properties about format consistency (1.5, 8.1, 8.2, 8.4) can be unified into a single format validation property
- Classification properties (2.1, 2.2, 2.3, 2.4) can be combined into one comprehensive classification property

### Core Properties

**Property 1: Query parsing extracts place names**
*For any* user input string, the query parser should correctly identify place names when present and return null when no place is mentioned
**Validates: Requirements 1.1**

**Property 2: Single category classification**
*For any* place query, the classification engine should assign exactly one category (Tourist Trap, Mixed, Local Favorite, or Unknown) and never multiple categories
**Validates: Requirements 1.2, 2.4**

**Property 3: Structured response completeness**
*For any* processed query, the response should contain all mandatory sections (Verdict, Local Reality, Best Time to Visit, Local Alternative, Cultural & Behavior Tips) with either content or appropriate fallback messages
**Validates: Requirements 1.3, 8.1, 8.3**

**Property 4: Database-only information sourcing**
*For any* system response, all information should come exclusively from the Local_Knowledge_Database with no external data sources, online reviews, ratings, or social media content
**Validates: Requirements 2.5, 3.5, 5.5, 6.1, 6.3, 6.4**

**Property 5: Classification rule consistency**
*For any* place with defined characteristics in the knowledge database, the classification should correctly apply tourist trap rules (high crowds + inflated pricing), mixed rules (locals visit at specific times), or local favorite rules (regular local usage + normal pricing)
**Validates: Requirements 2.1, 2.2, 2.3**

**Property 6: Tourist trap alternative provision**
*For any* place classified as Tourist Trap, the response should include a local alternative from the knowledge database or display the standard fallback message
**Validates: Requirements 3.1, 3.2**

**Property 7: Timing information handling**
*For any* place query, when timing information exists in the knowledge database, it should be included in the response, otherwise the standard "not available" message should be displayed
**Validates: Requirements 4.1, 4.2, 4.5**

**Property 8: Cultural tips provision**
*For any* response, cultural and behavioral tips should include 1-3 practical items from the knowledge database or display "Not available" when no tips exist
**Validates: Requirements 5.1, 5.2, 5.3, 5.5**

**Property 9: Response format consistency**
*For any* system response, the format should use the mandatory structure with correct section headers, exactly one verdict with appropriate emoji, and consistent content organization
**Validates: Requirements 1.5, 8.1, 8.2, 8.4**

**Property 10: Plain text input acceptance**
*For any* text input submitted to the system, it should be processed without requiring specific formatting or structure
**Validates: Requirements 7.2, 7.3**

**Property 11: Knowledge gap transparency**
*For any* query about places not in the knowledge database or when database is unavailable, the system should explicitly state that local context is unknown rather than making assumptions
**Validates: Requirements 6.2, 6.5**

## Error Handling

### Input Validation Errors
- **Empty queries**: Return structured response indicating no place was specified
- **Malformed input**: Process as plain text and attempt place extraction
- **Non-English characters**: Accept and process, relying on knowledge database matching

### Knowledge Database Errors
- **Missing product.md**: Return "Local Context Unknown" for all queries
- **Corrupted database**: Graceful degradation with unknown responses
- **Parsing errors**: Log error and return fallback responses

### Classification Errors
- **Ambiguous places**: Use first match or request clarification
- **Multiple matches**: Prioritize exact name matches over aliases
- **No category match**: Default to "Local Context Unknown"

### Response Generation Errors
- **Missing sections**: Include section with "Not available" message
- **Template errors**: Use fallback plain text format
- **Formatting failures**: Ensure basic structure is maintained

## Testing Strategy

### Unit Testing Approach
Unit tests will verify specific examples and edge cases:

- **Input parsing**: Test specific place names, edge cases like empty strings, special characters
- **Classification logic**: Test known places from product.md with expected categories
- **Response formatting**: Test specific format requirements and fallback messages
- **Error conditions**: Test database unavailability, corrupted data, malformed input
- **Integration points**: Test component interactions and data flow

### Property-Based Testing Approach
Property-based tests will verify universal properties across all inputs using **fast-check** library for JavaScript/TypeScript:

- **Minimum 100 iterations** per property test to ensure thorough coverage
- **Smart generators** that create realistic place names, user queries, and database states
- **Invariant verification** across all possible inputs and system states
- **Regression prevention** by testing properties that should never break

Each property-based test will be tagged with comments referencing the specific correctness property:
```javascript
// **Feature: tourist-local-reality-checker, Property 1: Query parsing extracts place names**
```

### Test Data Strategy
- **Synthetic test data**: Generated place information following product.md schema
- **Real examples**: Use actual places from product.md for validation
- **Edge cases**: Empty databases, missing fields, boundary conditions
- **Negative cases**: Invalid inputs, corrupted data, system failures

### Coverage Requirements
- **Functional coverage**: All user stories and acceptance criteria
- **Property coverage**: All correctness properties implemented as tests
- **Error coverage**: All error conditions and edge cases
- **Integration coverage**: End-to-end user workflows

The dual testing approach ensures both concrete correctness (unit tests) and general behavioral correctness (property tests), providing comprehensive validation of the system's reliability and adherence to local knowledge principles.