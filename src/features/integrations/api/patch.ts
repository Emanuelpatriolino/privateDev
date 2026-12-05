/**
 * Parse leve de diffs unificados para a importação de patch (seção 7.5).
 * O backend real valida com `git apply --check`; aqui extraímos os caminhos
 * para pré-visualizar o que o patch afeta.
 */
export function parseDiffPaths(diff: string): string[] {
  const paths = new Set<string>();
  const pattern = /^\+\+\+ b\/(.+)$/gm;
  let match = pattern.exec(diff);
  while (match !== null) {
    const path = match[1]?.trim();
    if (path && path !== "/dev/null") paths.add(path);
    match = pattern.exec(diff);
  }
  return [...paths];
}

export function hasDiffHeaders(diff: string): boolean {
  return diff.includes("--- a/") || diff.includes("+++ b/");
}
