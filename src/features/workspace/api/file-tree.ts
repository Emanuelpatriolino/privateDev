import type { FileNode } from "@/shared/types/core";

/**
 * Converte a lista plana de arquivos do runtime (Fase 3) na árvore que o
 * explorer renderiza. Função pura e neutra: servidores e cliente podem
 * importar. Ordena diretórios antes de arquivos, alfabético.
 */
export function buildFileTree(paths: string[]): FileNode[] {
  const root: FileNode = { path: "", name: "", type: "dir", children: [] };

  for (const path of [...paths].sort((a, b) => a.localeCompare(b))) {
    const segments = path.split("/").filter(Boolean);
    let cursor = root;
    for (const [index, segment] of segments.entries()) {
      const isFile = index === segments.length - 1;
      cursor.children ??= [];
      let next = cursor.children.find((child) => child.name === segment);
      if (!next) {
        next = {
          path: segments.slice(0, index + 1).join("/"),
          name: segment,
          type: isFile ? "file" : "dir",
          ...(isFile ? {} : { children: [] }),
        };
        cursor.children.push(next);
      }
      cursor = next;
    }
  }

  sortTree(root);
  return root.children ?? [];
}

function sortTree(node: FileNode): void {
  if (!node.children) return;
  node.children.sort((a, b) => {
    if (a.type !== b.type) return a.type === "dir" ? -1 : 1;
    return a.name.localeCompare(b.name);
  });
  for (const child of node.children) sortTree(child);
}

/** Achata a árvore de volta na lista de caminhos de arquivos. */
export function flattenPaths(tree: FileNode[]): string[] {
  const out: string[] = [];
  for (const node of tree) {
    if (node.type === "file") {
      out.push(node.path);
    } else {
      out.push(...flattenPaths(node.children ?? []));
    }
  }
  return out;
}
