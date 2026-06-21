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
