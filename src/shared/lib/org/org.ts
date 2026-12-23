export function splitOrg(org: string) {
  const match = /^(.*?) \((.*)\)$/.exec(org);
  return match?.[1] ? { alias: match[2], name: match[1] } : { alias: undefined, name: org };
}

export function orgInitial(name: string) {
  return name.replace(/^GIST\s*/, '').slice(0, 1);
}
