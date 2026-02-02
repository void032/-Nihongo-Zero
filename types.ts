export interface HiraganaChar {
  romaji: string;
  char: string;
  strokeCount: number;
  // In a real app, this would be a path to an SVG or image
  strokeImage?: string; 
}

export interface HiraganaGroup {
  id: string;
  name: string;
  chars: HiraganaChar[];
}

export interface UserState {
  currentGroupId: string; // The group currently being studied
  unlockedGroupIds: string[]; // List of IDs
  xp: number;
  completedGroups: string[]; // Groups where quiz is passed
}

export type AppView = 'SKILL_TREE' | 'DOJO' | 'QUIZ' | 'ADVENTURE';

export interface GradingResult {
  status: 'Pass' | 'Retry';
  feedback: string;
}

export interface QuizQuestion {
  id: number;
  question: string;
  options: string[];
  correctAnswer: string;
  type: 'ROM_TO_JP' | 'JP_TO_ROM' | 'AUDIO_TO_JP';
}
