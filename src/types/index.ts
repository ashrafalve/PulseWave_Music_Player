export interface Song {
  id: string;
  title: string;
  artist: string;
  album: string;
  coverUrl: string;
  duration: number; // Duration in seconds
  fileBlob?: Blob; // The actual audio file stored in DB
  mimeType?: string;
  dateAdded: number;
  isFavorite: boolean;
}

export interface Playlist {
  id: string;
  name: string;
  coverUrl: string;
  songs: string[]; // Array of Song IDs
  dateCreated: number;
}

export type RepeatMode = 'off' | 'all' | 'one';

export interface PlayerState {
  currentSong: Song | null;
  isPlaying: boolean;
  volume: number;
  currentTime: number;
  duration: number;
  queue: Song[];
  shuffle: boolean;
  repeat: RepeatMode;
}

export interface UserSettings {
  theme: 'dark' | 'light';
  lastPlayedSongId?: string;
  lastPlaybackPosition?: number;
  lastVolume?: number;
}