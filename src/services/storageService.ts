import { Song, Playlist, UserSettings } from '../types';

const DB_NAME = 'MusicPlayerDB';
const DB_VERSION = 1;
const STORE_SONGS = 'songs';
const STORE_PLAYLISTS = 'playlists';
const SETTINGS_KEY = 'user_settings';

class StorageService {
    private db: IDBDatabase | null = null;

    async init(): Promise<void> {
        return new Promise((resolve, reject) => {
            const request = indexedDB.open(DB_NAME, DB_VERSION);

            request.onerror = () => reject(request.error);

            request.onsuccess = () => {
                this.db = request.result;
                resolve();
            };

            request.onupgradeneeded = (event) => {
                const db = (event.target as IDBOpenDBRequest).result;

                if (!db.objectStoreNames.contains(STORE_SONGS)) {
                    db.createObjectStore(STORE_SONGS, { keyPath: 'id' });
                }

                if (!db.objectStoreNames.contains(STORE_PLAYLISTS)) {
                    db.createObjectStore(STORE_PLAYLISTS, { keyPath: 'id' });
                }
            };
        });
    }

    // Songs
    async addSong(song: Song): Promise<void> {
        await this.performTransaction(STORE_SONGS, 'readwrite', (store) => store.put(song));
    }

    async getAllSongs(): Promise<Song[]> {
        return this.performTransaction(STORE_SONGS, 'readonly', (store) => store.getAll());
    }

    async getSong(id: string): Promise<Song | undefined> {
        return this.performTransaction(STORE_SONGS, 'readonly', (store) => store.get(id));
    }

    async updateSong(song: Song): Promise<void> {
        await this.performTransaction(STORE_SONGS, 'readwrite', (store) => store.put(song));
    }

    async deleteSong(id: string): Promise<void> {
        await this.performTransaction(STORE_SONGS, 'readwrite', (store) => store.delete(id));
    }

    // Playlists
    async savePlaylist(playlist: Playlist): Promise<void> {
        await this.performTransaction(STORE_PLAYLISTS, 'readwrite', (store) => store.put(playlist));
    }

    async getPlaylists(): Promise<Playlist[]> {
        return this.performTransaction(STORE_PLAYLISTS, 'readonly', (store) => store.getAll());
    }

    async addSongToPlaylist(playlistId: string, songId: string): Promise<void> {
        const playlist = await this.performTransaction<Playlist>(STORE_PLAYLISTS, 'readonly', (store) => store.get(playlistId));
        if (playlist) {
            if (!playlist.songs.includes(songId)) {
                playlist.songs.push(songId);
                await this.performTransaction(STORE_PLAYLISTS, 'readwrite', (store) => store.put(playlist));
            }
        }
    }

    async deletePlaylist(id: string): Promise<void> {
        await this.performTransaction(STORE_PLAYLISTS, 'readwrite', (store) => store.delete(id));
    }

    // Settings (LocalStorage)
    saveSettings(settings: Partial<UserSettings>): void {
        const current = this.getSettings();
        const updated = { ...current, ...settings };
        localStorage.setItem(SETTINGS_KEY, JSON.stringify(updated));
    }

    getSettings(): UserSettings {
        const stored = localStorage.getItem(SETTINGS_KEY);
        return stored ? JSON.parse(stored) : { theme: 'dark' };
    }

    // Helper
    private async performTransaction<T>(
        storeName: string,
        mode: IDBTransactionMode,
        action: (store: IDBObjectStore) => IDBRequest<T>
    ): Promise<T> {
        if (!this.db) await this.init();

        return new Promise((resolve, reject) => {
            const transaction = this.db!.transaction(storeName, mode);
            const store = transaction.objectStore(storeName);
            const request = action(store);

            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    }
}

export const storageService = new StorageService();
