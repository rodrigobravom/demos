export const ALLOWED_EXTENSIONS = ["mp3", "wav", "m4a", "aac", "flac", "aif", "aiff", "ogg", "opus"] as const;

export const MAX_FILE_BYTES = 209715200; // 200 MB
export const DEFAULT_STORAGE_LIMIT_BYTES = 2147483648; // 2 GB

// Validade das URLs pré-assinadas, em segundos.
export const UPLOAD_URL_TTL = 900;
export const PLAY_URL_TTL = 3600;
export const DOWNLOAD_URL_TTL = 300;

export const PREVIEW = { bitrate: "128k", sampleRate: 44100, channels: 2 } as const;

export const STALE_UPLOAD_MS = 24 * 3600 * 1000;
export const STALE_PROCESSING_MS = 15 * 60 * 1000;
