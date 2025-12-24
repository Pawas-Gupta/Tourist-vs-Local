# Requirements Document

## Introduction

The Tourist vs Local — Reality Checker is a web-based application that provides authentic local insights about places in Agra, Uttar Pradesh, India. The system helps users distinguish between tourist traps, mixed venues, and genuine local favorites by analyzing user queries against curated local knowledge and providing structured, actionable advice from a local perspective.

## Glossary

- **Reality_Checker_System**: The web application that processes user queries and provides local vs tourist classifications
- **Local_Knowledge_Database**: The product.md file containing curated information about Agra locations, timing, and cultural context
- **Classification_Engine**: The component that categorizes places into Tourist Trap, Mixed, or Local Favorite
- **User_Query**: Text input from users asking about places or experiences in Agra
- **Verdict**: The final classification result (Tourist Trap ❌, Mixed ⚠️, or Local Favorite ✅)
- **Local_Alternative**: A suggested alternative place when the queried location is classified as a Tourist Trap
- **Cultural_Tips**: Practical advice based on local customs and behaviors

## Requirements

### Requirement 1

**User Story:** As a traveler visiting Agra, I want to enter the name of a place and receive a local reality check, so that I can make informed decisions about where to visit.

#### Acceptance Criteria

1. WHEN a user enters a place name in the input field, THE Reality_Checker_System SHALL parse the query and identify the mentioned location
2. WHEN a user submits a query, THE Reality_Checker_System SHALL classify the place into exactly one category using only Local_Knowledge_Database information
3. WHEN the system processes a query, THE Reality_Checker_System SHALL provide a structured response containing verdict, reasoning, timing, alternatives, and cultural tips
4. WHEN a place is not defined in Local_Knowledge_Database, THE Reality_Checker_System SHALL respond with "Local Context Unknown" verdict
5. WHEN displaying results, THE Reality_Checker_System SHALL use the mandatory response format for consistent UI rendering

### Requirement 2

**User Story:** As a user, I want to receive accurate classifications of places as Tourist Trap, Mixed, or Local Favorite, so that I can avoid overpriced or overcrowded locations.

#### Acceptance Criteria

1. WHEN analyzing a location, THE Classification_Engine SHALL apply the rules from Local_Knowledge_Database to determine if high crowds and inflated pricing indicate a Tourist Trap
2. WHEN evaluating a place, THE Classification_Engine SHALL identify Mixed locations where locals visit only at specific times
3. WHEN assessing a venue, THE Classification_Engine SHALL recognize Local Favorites based on regular local usage and normal pricing
4. WHEN classifying any location, THE Classification_Engine SHALL assign exactly one category without ambiguity
5. WHEN providing reasoning, THE Reality_Checker_System SHALL justify the classification using only facts from Local_Knowledge_Database

### Requirement 3

**User Story:** As a user receiving a Tourist Trap verdict, I want to get a local alternative suggestion, so that I can experience authentic local culture instead.

#### Acceptance Criteria

1. WHEN a place is classified as Tourist Trap, THE Reality_Checker_System SHALL provide a local alternative from Local_Knowledge_Database
2. WHEN no alternative is defined in Local_Knowledge_Database, THE Reality_Checker_System SHALL display "No local alternative defined in product.md"
3. WHEN suggesting alternatives, THE Reality_Checker_System SHALL include timing recommendations for the alternative location
4. WHERE a place is classified as Mixed or Local Favorite, THE Reality_Checker_System SHALL optionally provide alternatives
5. WHEN providing alternatives, THE Reality_Checker_System SHALL ensure suggestions come only from Local_Knowledge_Database

### Requirement 4

**User Story:** As a user, I want to receive timing guidance for visiting places, so that I can avoid crowds and harsh weather conditions.

#### Acceptance Criteria

1. WHEN timing information exists in Local_Knowledge_Database, THE Reality_Checker_System SHALL provide specific best time recommendations
2. WHEN no timing information is available, THE Reality_Checker_System SHALL display "Local timing information not available"
3. WHEN providing timing advice, THE Reality_Checker_System SHALL consider local factors like heat, crowds, and seasonal variations
4. WHEN suggesting visit times, THE Reality_Checker_System SHALL distinguish between tourist-heavy and local-preferred time slots
5. WHEN displaying timing guidance, THE Reality_Checker_System SHALL format the information clearly in the "Best Time to Visit" section

### Requirement 5

**User Story:** As a user, I want to receive cultural and behavioral tips, so that I can respect local customs and navigate the area like a local.

#### Acceptance Criteria

1. WHEN providing cultural guidance, THE Reality_Checker_System SHALL include 1-3 practical tips from Local_Knowledge_Database
2. WHEN cultural information is unavailable, THE Reality_Checker_System SHALL display "Not available" in the Cultural & Behavior Tips section
3. WHEN offering behavioral advice, THE Reality_Checker_System SHALL focus on practical actions like dress codes, bargaining, and photography etiquette
4. WHEN presenting tips, THE Reality_Checker_System SHALL use advisory tone without being judgmental
5. WHEN displaying cultural guidance, THE Reality_Checker_System SHALL ensure all advice comes exclusively from Local_Knowledge_Database

### Requirement 6

**User Story:** As a system administrator, I want the system to rely exclusively on the Local_Knowledge_Database, so that responses remain authentic and locally-sourced without external bias.

#### Acceptance Criteria

1. WHEN processing any query, THE Reality_Checker_System SHALL use only information from Local_Knowledge_Database
2. WHEN Local_Knowledge_Database is unavailable or corrupted, THE Reality_Checker_System SHALL provide generic unknown responses
3. IF external data sources are accessed, THEN THE Reality_Checker_System SHALL reject the information and rely solely on Local_Knowledge_Database
4. WHEN generating responses, THE Reality_Checker_System SHALL not incorporate online reviews, ratings, or social media popularity
5. WHEN the system lacks information, THE Reality_Checker_System SHALL explicitly state that local context is unknown rather than making assumptions

### Requirement 7

**User Story:** As a user, I want to interact with a simple web interface, so that I can quickly get local insights without complex navigation.

#### Acceptance Criteria

1. WHEN the website loads, THE Reality_Checker_System SHALL display a single text input field for place queries
2. WHEN a user enters text, THE Reality_Checker_System SHALL accept plain text input without requiring specific formatting
3. WHEN a user submits a query, THE Reality_Checker_System SHALL process the input and display results in a structured response panel
4. WHEN displaying results, THE Reality_Checker_System SHALL use consistent formatting with emojis only in the Verdict line
5. WHEN the interface updates, THE Reality_Checker_System SHALL maintain clear visual separation between different sections of the response

### Requirement 8

**User Story:** As a user, I want to receive responses in a consistent format, so that I can easily find the information I need across different queries.

#### Acceptance Criteria

1. WHEN generating any response, THE Reality_Checker_System SHALL use the mandatory format with Verdict, Local Reality, Best Time to Visit, Local Alternative, and Cultural & Behavior Tips sections
2. WHEN displaying verdicts, THE Reality_Checker_System SHALL use exactly one of the three classifications with appropriate emoji indicators
3. WHEN structuring responses, THE Reality_Checker_System SHALL ensure each section contains relevant information or appropriate "not available" messages
4. WHEN formatting output, THE Reality_Checker_System SHALL maintain consistent section headers and content organization
5. WHEN presenting information, THE Reality_Checker_System SHALL use clear, neutral language that sounds like knowledgeable local advice