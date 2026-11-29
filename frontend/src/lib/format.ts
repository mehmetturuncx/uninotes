import type { FolderItem } from '../types/api';

export function formatBytes(bytes?: number): string {
  if (bytes === undefined || bytes === null || Number.isNaN(bytes)) return '';
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} KB`;
  const mb = kb / 1024;
  return `${mb.toFixed(1)} MB`;
}

export function formatDateTR(isoString?: string): string {
  if (!isoString) return '';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat('tr-TR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

export function formatMimeBadge(mimeType: string): string {
  if (mimeType === 'application/pdf') return 'PDF';
  if (mimeType === 'image/jpeg') return 'JPG';
  if (mimeType === 'image/png') return 'PNG';
  if (mimeType === 'image/webp') return 'WEBP';
  return mimeType.split('/')[1]?.toUpperCase() || 'DOSYA';
}

export interface FolderNode extends FolderItem {
  children: FolderNode[];
  depth: number;
  pathLabel: string;
}

export function buildFolderHierarchy(folders: FolderItem[]): {
  roots: FolderNode[];
  flatOrdered: FolderNode[];
  byId: Map<string, FolderNode>;
} {
  const byId = new Map<string, FolderNode>();
  for (const f of folders) {
    byId.set(f.id, { ...f, children: [], depth: 0, pathLabel: f.name });
  }

  const roots: FolderNode[] = [];
  for (const node of byId.values()) {
    if (node.parentId && byId.has(node.parentId)) {
      byId.get(node.parentId)!.children.push(node);
    } else {
      roots.push(node);
    }
  }

  const sortAlpha = (a: FolderNode, b: FolderNode) => a.name.localeCompare(b.name, 'tr');
  roots.sort(sortAlpha);

  const flatOrdered: FolderNode[] = [];
  const walk = (nodes: FolderNode[], depth: number, prefix: string) => {
    nodes.sort(sortAlpha);
    for (const n of nodes) {
      n.depth = depth;
      n.pathLabel = prefix ? `${prefix} / ${n.name}` : n.name;
      flatOrdered.push(n);
      walk(n.children, depth + 1, n.pathLabel);
    }
  };
  walk(roots, 0, '');

  return { roots, flatOrdered, byId };
}

export function getBreadcrumbTrail(
  folderId: string | null,
  byId: Map<string, FolderNode>
): FolderNode[] {
  const trail: FolderNode[] = [];
  let current = folderId ? byId.get(folderId) : undefined;
  const visited = new Set<string>();
  while (current && !visited.has(current.id)) {
    visited.add(current.id);
    trail.unshift(current);
    current = current.parentId ? byId.get(current.parentId) : undefined;
  }
  return trail;
}

export function collectDescendantIds(folderId: string, byId: Map<string, FolderNode>): Set<string> {
  const ids = new Set<string>([folderId]);
  const stack = [byId.get(folderId)];
  while (stack.length > 0) {
    const node = stack.pop();
    if (!node) continue;
    for (const child of node.children) {
      if (!ids.has(child.id)) {
        ids.add(child.id);
        stack.push(child);
      }
    }
  }
  return ids;
}

export interface SummaryBlock {
  type: 'heading' | 'bullet' | 'paragraph';
  content: string;
}

export function parseSummaryMarkdown(markdown: string): SummaryBlock[] {
  const lines = markdown.split(/\r?\n/);
  const blocks: SummaryBlock[] = [];

  for (const raw of lines) {
    const line = raw.trim();
    if (!line) continue;
    if (/^#{1,4}\s+/.test(line)) {
      blocks.push({ type: 'heading', content: line.replace(/^#{1,4}\s+/, '') });
    } else if (/^([•\-*]|\d+\.)\s+/.test(line)) {
      blocks.push({ type: 'bullet', content: line.replace(/^([•\-*]|\d+\.)\s+/, '') });
    } else {
      blocks.push({ type: 'paragraph', content: line });
    }
  }
  return blocks;
}
