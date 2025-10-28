export interface ElectronAPI {
  invoke: (channel: string, data?: any) => Promise<any>;
  on: (channel: string, callback: (...args: any[]) => void) => void;
  removeListener: (channel: string, callback: (...args: any[]) => void) => void;
}

// Extend File interface for Electron's path property
interface ElectronFile extends File {
  path: string;
}

declare global {
  interface Window {
    electron: ElectronAPI;
  }

  interface FileList {
    [index: number]: ElectronFile;
  }
}
