export interface FortuneItem {
  number: number;
  title: string;
  content: string;
}

export interface FortuneSummary {
  catchphrase: string;
  compatibilityHeading: string;
  scores: {
    恋愛運: number;
    仕事運: number;
    金運: number;
    健康運: number;
    対人運: number;
    総合運: number;
  };
}

export interface UserInput {
  name: string;
  year: string;
  month: string;
  day: string;
  time: string;
  birthplace: string;
  gender: string;
}

export interface LuckyItems {
  color: string;
  item: string;
  direction: string;
  number: number;
  flower: string;
  food: string;
}

export interface PastLife {
  type: string;
  description: string;
  trait: string;
}

export interface CareerItem {
  rank: number;
  name: string;
  reason: string;
}

export interface MonthCalendar {
  month: number;
  score: number;
  lucky: string;
  caution: string;
}

export interface YearTimeline {
  year: number;
  love: number;
  work: number;
  money: number;
  health: number;
  summary: string;
}

export interface ExtraFortune {
  lucky: LuckyItems;
  pastLife: PastLife;
  career: CareerItem[];
  monthlyCalendar: MonthCalendar[];
  yearlyTimeline: YearTimeline[];
}

export interface CompatibilityScoreBreakdown {
  恋愛: number;
  価値観: number;
  コミュニケーション: number;
  将来設計: number;
  日常生活: number;
}

export interface CompatibilityForecast {
  period: string;
  description: string;
}

export interface CompatibilityMonthCalendar {
  month: number;
  score: number;
  description: string;
}

export interface CompatibilityTypeAnalysis {
  selfType: string;
  partnerType: string;
  combinationType: string;
  description: string;
}

export interface CompatibilityResult {
  items: FortuneItem[];
  scoreBreakdown: CompatibilityScoreBreakdown;
  scenes: string[];
  forecast: CompatibilityForecast[];
  monthlyCalendar: CompatibilityMonthCalendar[];
  typeAnalysis: CompatibilityTypeAnalysis;
}
