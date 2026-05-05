export type AvatarId = 'a1' | 'a2' | 'a3' | 'a4' | 'a5' | 'a6';

export type BoosterId = 'none' | 'double_click' | 'double_income';

export type BusinessId = 'stall' | 'cafe' | 'carwash';

export interface UserGameState {
  cash: number;
  gems: number;
  businesses: Partial<Record<BusinessId, number>>; // count owned
  workers: Partial<Record<BusinessId, number>>; // workers per business type
  booster: BoosterId;
  tutorialDone: boolean;
}

export interface UserProfile {
  uid: string;
  displayName: string;
  avatarId: AvatarId;
}

export interface UserDoc extends UserProfile, UserGameState {
  createdAt?: unknown;
  updatedAt?: unknown;
  score: number; // leaderboard score (derived)
  syncCode?: string; // simple "login code" to copy progress to another device
}
