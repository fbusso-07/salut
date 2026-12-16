// Secret links must never end up in a log: /surprise/<token> becomes /surprise/•••, and query strings are dropped.
export function safePath(path: string) {
  return path.split("?")[0].replace(/^\/surprise\/[^/]+/, "/surprise/•••").slice(0, 300);
}
