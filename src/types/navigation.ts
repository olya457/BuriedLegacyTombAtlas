import type {Article, LocationSite, PyramidRiddle} from '../data/types';

export type MainTabKey = 'atlas' | 'research' | 'challenge' | 'pyramid' | 'tower';

export type RootStackParamList = {
  Loading: undefined;
  Onboarding: undefined;
  MainTabs: {tab?: MainTabKey} | undefined;
  SiteDetail: {site: LocationSite};
  ArticleDetail: {article: Article};
  NoteEditor: {noteId?: string} | undefined;
  ChallengeGame: undefined;
  ChallengeResult: {score: number; total: number};
  PyramidChamber: {riddle: PyramidRiddle};
  TowerGame: {level?: number} | undefined;
  TowerResult: {completed: number; total: number; time: number; isRecord: boolean};
};

declare global {
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamList {}
  }
}
