import { HiraganaGroup, UserState } from './types';

export const HIRAGANA_DATA: HiraganaGroup[] = [
  {
    id: 'group_1',
    name: 'Vowels (A-I-U-E-O)',
    chars: [
      { romaji: 'a', char: 'あ', strokeCount: 3 },
      { romaji: 'i', char: 'い', strokeCount: 2 },
      { romaji: 'u', char: 'う', strokeCount: 2 },
      { romaji: 'e', char: 'え', strokeCount: 2 },
      { romaji: 'o', char: 'お', strokeCount: 3 },
    ],
  },
  {
    id: 'group_2',
    name: 'K-Row (Ka-Ki-Ku-Ke-Ko)',
    chars: [
      { romaji: 'ka', char: 'か', strokeCount: 3 },
      { romaji: 'ki', char: 'き', strokeCount: 4 },
      { romaji: 'ku', char: 'く', strokeCount: 1 },
      { romaji: 'ke', char: 'け', strokeCount: 3 },
      { romaji: 'ko', char: 'こ', strokeCount: 2 },
    ],
  },
  {
    id: 'group_3',
    name: 'S-Row (Sa-Shi-Su-Se-So)',
    chars: [
      { romaji: 'sa', char: 'さ', strokeCount: 3 },
      { romaji: 'shi', char: 'し', strokeCount: 1 },
      { romaji: 'su', char: 'す', strokeCount: 2 },
      { romaji: 'se', char: 'せ', strokeCount: 3 },
      { romaji: 'so', char: 'そ', strokeCount: 1 },
    ],
  },
];

export const INITIAL_STATE: UserState = {
  currentGroupId: 'group_1',
  unlockedGroupIds: ['group_1'],
  xp: 0,
  completedGroups: [],
};
