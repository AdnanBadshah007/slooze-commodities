/** Application role values (SQLite stores plain strings). */
export enum Role {
  MANAGER = 'MANAGER',
  STORE_KEEPER = 'STORE_KEEPER',
}

export function parseRole(raw: unknown): Role | undefined {
  if (raw === Role.MANAGER || raw === Role.STORE_KEEPER) {
    return raw;
  }
  return undefined;
}
