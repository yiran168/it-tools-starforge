import type { Group, Permissions } from './chmod-calculator.types';
import { computeChmodOctalRepresentation, computeChmodSymbolicRepresentation } from './chmod-calculator.service';

export interface ChmodMode {
  permissions: Permissions
  setuid: boolean
  setgid: boolean
  sticky: boolean
}

const groups = ['owner', 'group', 'public'] as const;

function readOctal(value: string): ChmodMode {
  const [special, owner, group, publicBits] = value.padStart(4, '0').split('').map(Number);
  function bits(n: number) {
    return { read: Boolean(n & 4), write: Boolean(n & 2), execute: Boolean(n & 1) };
  }
  return {
    permissions: { owner: bits(owner), group: bits(group), public: bits(publicBits) },
    setuid: Boolean(special & 4),
    setgid: Boolean(special & 2),
    sticky: Boolean(special & 1),
  };
}

export function parseChmodMode(raw: string): ChmodMode | undefined {
  const value = raw.trim();
  if (/^[0-7]{3,4}$/.test(value)) {
    return readOctal(value);
  }

  // Accept the optional leading file kind and trailing ACL/context marker from ls.
  const symbolic = /^[bcdlps-]?([r-][w-][xsS-][r-][w-][xsS-][r-][w-][xtT-])(?:[+.@])?$/.exec(value)?.[1];
  if (!symbolic) {
    return undefined;
  }
  const permissions = {} as Permissions;
  groups.forEach((key: Group, group) => {
    const [read, write, execute] = symbolic.slice(group * 3, group * 3 + 3);
    permissions[key] = { read: read === 'r', write: write === 'w', execute: /[xst]/.test(execute) };
  });
  return {
    permissions,
    setuid: /[sS]/.test(symbolic[2]),
    setgid: /[sS]/.test(symbolic[5]),
    sticky: /[tT]/.test(symbolic[8]),
  };
}

export function formatChmodMode(mode: ChmodMode) {
  const special = (mode.setuid ? 4 : 0) + (mode.setgid ? 2 : 0) + (mode.sticky ? 1 : 0);
  const octal = computeChmodOctalRepresentation({ permissions: mode.permissions });
  const symbolic = computeChmodSymbolicRepresentation({ permissions: mode.permissions }).split('');
  if (mode.setuid) {
    symbolic[2] = mode.permissions.owner.execute ? 's' : 'S';
  }
  if (mode.setgid) {
    symbolic[5] = mode.permissions.group.execute ? 's' : 'S';
  }
  if (mode.sticky) {
    symbolic[8] = mode.permissions.public.execute ? 't' : 'T';
  }
  return { octal: special ? `${special}${octal}` : octal, symbolic: symbolic.join('') };
}
