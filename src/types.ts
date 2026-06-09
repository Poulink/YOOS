export type DeviceType = 'mobile' | 'pc';
export type AppStep = 'welcome' | 'warnings' | 'joke' | 'setup' | 'installing' | 'booting' | 'desktop';

export interface UserSettings {
  username: string;
  language: string;
  theme: 'light' | 'dark';
  wifi: string | null;
  disk: string | null;
  wallpaper?: string | null;
}

export interface FSFile {
  id: string;
  name: string;
  type: 'image' | 'text' | 'folder' | 'shortcut' | 'url' | 'unknown';
  content?: string; // URL or text content
  path: string; // e.g. '/Desktop', '/Trash'
  targetApp?: string; // For app shortcuts
  customIcon?: string; // e.g. '🎮'
  x?: number; // Desktop X pos
  y?: number; // Desktop Y pos
}

export interface OsApi {
  downloadFile: (file: FSFile) => void;
  setWallpaper: (url: string | null) => void;
  openFile: (file: FSFile) => void;
  getFiles: () => FSFile[];
  updateFile: (fileId: string, updates: Partial<FSFile>) => void;
  deleteFile: (fileId: string) => void;
  deleteForever: (fileId: string) => void;
  factoryReset?: () => void;
}

export interface AppState {
  step: AppStep;
  deviceType: DeviceType | null;
  settings: UserSettings;
  tourCompleted: boolean;
}

