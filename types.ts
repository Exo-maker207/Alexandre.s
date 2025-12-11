
export enum GradeLevel {
  S4 = "Secondary 4",
  S5 = "Secondary 5",
  S6 = "Secondary 6"
}

export enum QuestionType {
  MCQ = "Multiple Choice",
  STATE_EXPLAIN = "State and Explain",
  CALCULATION = "Maths Calculation / Function"
}

export enum Subject {
  MATHS = "Mathematics",
  ECONOMICS = "Economics",
  ENTREPRENEURSHIP = "Entrepreneurship",
  COMPUTER_SCIENCE = "Computer Science"
}

export enum Language {
  EN = "English",
  FR = "Français"
}

export enum Difficulty {
  EASY = "Easy",
  MEDIUM = "Medium",
  HARD = "Hard"
}

export enum AppView {
  HOME = "home",
  QUIZ = "quiz",
  RESULTS = "results",
  NOTES = "notes"
}

export interface GeneratedQuestion {
  id: string;
  questionText: string;
  type: QuestionType;
  options?: string[]; // Only for MCQ
  correctAnswer: string;
  explanation: string;
  topic: string;
  difficulty: string;
}

export interface UserPreferences {
  grade: GradeLevel;
  subject: Subject;
  questionType: QuestionType;
  topic: string;
  language: Language;
  quantity: number;
  difficulty: Difficulty;
}
