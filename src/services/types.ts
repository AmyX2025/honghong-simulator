export type ParentRole = 'mom' | 'dad';

export interface Scenario {
  id: string;
  title: string;
  description: string;
  openingLine: string;
}

export interface ChatMessage {
  role: 'user' | 'parent';
  content: string;
  moodScore?: number;
}

export interface Option {
  text: string;
  scoreChange: number;
}

export interface LLMResponse {
  message: string;
  moodScore: number;
  moodChange: number;
  options: Option[];
}

export interface MonologueResponse {
  monologue: string;
}

export interface GameState {
  role: ParentRole;
  scenario: Scenario;
  currentRound: number;
  maxRounds: number;
  moodScore: number;
  messages: ChatMessage[];
  currentOptions: Option[];
  isFinished: boolean;
}
