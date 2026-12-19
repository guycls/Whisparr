// Identifies a running search or match, so its progress can be requested while it runs
export default function createProgressId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 11)}`;
}
