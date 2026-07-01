/** S3 remote data — update JSON here without rebuilding the app (public-read bucket). */
export const REMOTE_DATA = {
  bucket: 'ravneet-info',
  /** Path prefix inside the bucket for IPL game assets. */
  prefix: 'ipl',
  /** Minimum splash duration so the intro doesn’t flash too quickly (ms). */
  minSplashMs: 2500,
} as const;

export function remoteAssetUrl(filename: string): string {
  return `https://${REMOTE_DATA.bucket}.s3.amazonaws.com/${REMOTE_DATA.prefix}/${filename}`;
}

export const REMOTE_FILES = {
  database: 'iplDatabase.json',
  stats: 'iplStats.json',
  gameConfig: 'gameConfig.json',
  splashVideo: 'splash.mp4',
} as const;

export const REMOTE_URLS = {
  database: remoteAssetUrl(REMOTE_FILES.database),
  stats: remoteAssetUrl(REMOTE_FILES.stats),
  gameConfig: remoteAssetUrl(REMOTE_FILES.gameConfig),
  splashVideo: remoteAssetUrl(REMOTE_FILES.splashVideo),
} as const;
