export type AppLanguage = 'en' | 'te';

export const TRANSLATIONS: Record<AppLanguage, Record<string, string>> = {
  en: {
    home: 'Home',
    explore: 'Explore',
    allSongs: 'All Songs',
    playlists: 'Playlists',
    favorites: 'Favorites',
    artists: 'Artists',
    albums: 'Albums',
    analytics: 'History & Stats',
    search: 'Search',
    diary: 'Vinyl Diary',
    settings: 'Settings',
    addToCollection: 'Add to Collection',
    aiCurator: 'AI Smart Curator',
    searchPlaceholder: 'Search songs, artists...',
    offlineBanner: 'You are offline. Cached app shell and recently played tracks remain available.',
    noTrackSelected: 'No track selected',
    selectMelody: 'Select any melody to begin playback',
    skipToNext: 'Skip to next track',
    audioErrorTitle: 'Audio stream failed to load',
    languageLabel: 'Language',
  },
  te: {
    home: 'హోమ్',
    explore: 'అన్వేషించండి',
    allSongs: 'అన్ని పాటలు',
    playlists: 'ప్లేలిస్ట్‌లు',
    favorites: 'ఇష్టమైనవి',
    artists: 'గాయకులు',
    albums: 'ఆల్బమ్‌లు',
    analytics: 'వినిన చరిత్ర',
    search: 'వెతకండి',
    diary: 'వినైల్ డైరీ',
    settings: 'సెట్టింగ్‌లు',
    addToCollection: 'సేకరణకు జోడించు',
    aiCurator: 'AI స్మార్ట్ క్యూరేటర్',
    searchPlaceholder: 'పాటలు, గాయకులను వెతకండి...',
    offlineBanner: 'మీరు ఆఫ్‌లైన్‌లో ఉన్నారు. క్యాష్ చేసిన పాటలు మాత్రమే ప్లే అవుతాయి.',
    noTrackSelected: 'పాట ఎంచుకోలేదు',
    selectMelody: 'వినడానికి ఏదైనా పాటను ఎంచుకోండి',
    skipToNext: 'తదుపరి పాటకు వెళ్ళండి',
    audioErrorTitle: 'ఆడియో లోడ్ కాలేదు',
    languageLabel: 'భాష',
  },
};

export function t(lang: AppLanguage | undefined, key: string): string {
  const code: AppLanguage = lang === 'te' ? 'te' : 'en';
  return TRANSLATIONS[code][key] || TRANSLATIONS.en[key] || key;
}
