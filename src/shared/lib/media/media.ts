export function mediaUrl(value: string) {
  return /^(?:https?:)?\//.test(value) ? value : `/media/${value}`;
}
