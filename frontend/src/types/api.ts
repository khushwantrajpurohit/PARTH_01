export interface User {
  id: string;
  name: string;
  email: string;
  onboarding_complete: boolean;
  streak_count: number;
  created_at: string;
}

export interface AuthResponse {
  access_token: string;
  user: User;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface SignupRequest {
  name: string;
  email: string;
  password: string;
}

export interface OnboardingRequest {
  exam: string;
  target_rank: number;
  exam_date: string;
  hours_per_day: number;
}

export interface DiagnosticQuestion {
  id: string;
  question: string;
  options: string[];
  subject: string;
  topic: string;
}

export interface DiagnosticSubmitRequest {
  answers: { question_id: string; answer: number }[];
}

export interface DiagnosticResult {
  score: number;
  total: number;
  percentage: number;
  subject_breakdown: { subject: string; score: number; total: number }[];
}

export interface TodayPlan {
  date: string;
  topics: TodayTopic[];
  total_study_time: number;
  completed: boolean;
}

export interface TodayTopic {
  id: string;
  title: string;
  subject: string;
  estimated_minutes: number;
  completed: boolean;
  type: 'study' | 'quiz' | 'revision' | 'pyq';
}

export interface RoadmapDay {
  date: string;
  day_number: number;
  topics: RoadmapTopic[];
  status: 'done' | 'pending' | 'today';
}

export interface RoadmapTopic {
  id: string;
  title: string;
  subject: string;
  estimated_minutes: number;
  completed: boolean;
}

export interface TopicResource {
  id: string;
  type: 'note' | 'video' | 'resource';
  title: string;
  url?: string;
  content?: string;
  duration_minutes?: number;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correct_answer?: number;
  explanation?: string;
  topic: string;
  difficulty: 'easy' | 'medium' | 'hard';
}

export interface Quiz {
  id: string;
  title: string;
  topic_id: string;
  questions: QuizQuestion[];
  time_limit_minutes: number;
}

export interface QuizSubmitRequest {
  answers: { question_id: string; answer: number }[];
}

export interface QuizResult {
  quiz_id: string;
  score: number;
  total: number;
  percentage: number;
  questions: QuizQuestion[];
  answers: { question_id: string; user_answer: number; correct_answer: number; is_correct: boolean }[];
  topic_breakdown: { topic: string; score: number; total: number }[];
}

export interface PYQQuestion {
  id: string;
  subject: string;
  topic: string;
  difficulty: string;
  question_text: string;
}

export interface PYQAttemptRequest {
  self_marked_correct: boolean;
}

export interface PYQAttemptResult {
  success: boolean;
  updated_mastery?: number;
}

export interface ProgressSummary {
  total_study_hours: number;
  total_quizzes_taken: number;
  average_quiz_score: number;
  current_streak: number;
  longest_streak: number;
  weak_topics: { topic: string; score: number }[];
  score_trend: { date: string; score: number }[];
  subject_breakdown: { subject: string; percentage: number; hours: number }[];
  streak_history: { date: string; completed: boolean }[];
}

export interface RevisionItem {
  id: string;
  topic: string;
  question: string;
  subject: string;
  due_date: string;
  interval: number;
  repetitions: number;
  ease_factor: number;
  reviewed?: boolean;
}

export interface SettingsRequest {
  exam?: string;
  target_rank?: number;
  exam_date?: string;
  hours_per_day?: number;
}

export interface GateTestQuestion {
  id: string;
  question_text: string;
  options: string[];
  topic: string;
  subject: string;
  difficulty: string;
}

export interface GateTestGenerateRequest {
  num_questions: number;
  easy_percent: number;
  medium_percent: number;
  hard_percent: number;
  subjects?: string[];
}

export interface GateTestGenerateResponse {
  test_id: string;
  questions: GateTestQuestion[];
  total_questions: number;
  difficulty_breakdown: Record<string, number>;
}

export interface GateTestAnswer {
  question_id: string;
  selected_option: number;
}

export interface GateTestSubmitRequest {
  test_id: string;
  answers: GateTestAnswer[];
}

export interface GateTestResultQuestion {
  question_id: string;
  question_text: string;
  options: string[];
  correct_option: number;
  selected_option: number;
  is_correct: boolean;
  topic: string;
  subject: string;
  difficulty: string;
  explanation?: string;
}

export interface GateTestSubmitResponse {
  test_id: string;
  score: number;
  total: number;
  percentage: number;
  correct_count: number;
  incorrect_count: number;
  unanswered_count: number;
  subject_breakdown: Record<string, { correct: number; total: number; percentage: number }>;
  difficulty_breakdown: Record<string, { correct: number; total: number; percentage: number }>;
  questions: GateTestResultQuestion[];
}

export interface ExamSummary {
  exam: string;
  exam_date: string;
  days_remaining: number;
  total_study_hours: number;
  topics_covered: number;
  total_topics: number;
  coverage_percentage: number;
  average_quiz_score: number;
  readiness_score: number;
  weak_areas: string[];
  strong_areas: string[];
  recommendations: string[];
}
