export type FolderKey = 1 | 2 | 3;
export type PreviewKind = 'text' | 'image' | 'archive' | 'page' | 'audio';

export interface DemoFile {
  name: string;
  size: string;
  kind: PreviewKind;
  /** Folder that autoplay sends this file to */
  auto: FolderKey;
}

export const FOLDERS: { key: FolderKey; name: string }[] = [
  { key: 1, name: 'Projects' },
  { key: 2, name: 'Reference' },
  { key: 3, name: 'Archive' },
];

export const FILES: DemoFile[] = [
  { name: 'Field notes.md', size: '842 B', kind: 'text', auto: 1 },
  { name: 'Coastline.tif', size: '2.96 MB', kind: 'image', auto: 2 },
  { name: 'Atlas assets.zip', size: '149 MB', kind: 'archive', auto: 3 },
  { name: 'Print proofs.pdf', size: '410 KB', kind: 'page', auto: 1 },
  { name: 'session-04.wav', size: '86.9 MB', kind: 'audio', auto: 2 },
  { name: 'archive.tar', size: '13.6 MB', kind: 'archive', auto: 3 },
];

// The list of moves is the whole state: its length is the current file's position.
export const moveTo = (moves: FolderKey[], folder: FolderKey): FolderKey[] =>
  moves.length < FILES.length ? [...moves, folder] : moves;

export const undoLast = (moves: FolderKey[]): FolderKey[] => moves.slice(0, -1);

export const countIn = (moves: FolderKey[], folder: FolderKey): number =>
  moves.filter((f) => f === folder).length;
