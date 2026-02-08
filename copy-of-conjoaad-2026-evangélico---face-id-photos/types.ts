
export enum Period {
  PERIOD_1 = 'Período 1',
  PERIOD_2 = 'Período 2',
  PERIOD_3 = 'Período 3'
}

export interface Photo {
  id: string;
  url: string;
  period: Period;
  date: string;
  isActive: boolean;
  size: string;
}

export interface AdminStats {
  totalPhotos: number;
  totalViews: number;
  storageUsed: string;
  activeUsers: number;
}

export interface SearchResult {
  photo: Photo;
  matchScore: number;
}

export type ViewState = 'HOME' | 'SEARCH' | 'RESULTS' | 'ADMIN_LOGIN' | 'ADMIN_DASHBOARD';
