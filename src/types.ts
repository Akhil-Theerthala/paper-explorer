export interface BentoCardData {
    id: string;
    title: string;
    summary: string;
    importance: 1 | 2 | 3; // 1: small, 2: medium, 3: large
    promptForDetail: string; // The prompt to send to Gemini for expansion
    detailedContent?: string; // Populated on expansion
    type: 'concept' | 'finding' | 'methodology' | 'metric';
}

export interface PaperAnalysis {
    title: string;
    overview: string;
    cards: BentoCardData[];
}
