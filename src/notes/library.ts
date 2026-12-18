import units from './notes.json';

export const libraryPath = '/physics-1-algebra-based/revision-notes';

export function notePath(unitSlug: string, topicSlug: string, noteSlug: string) {
  return `${libraryPath}/${unitSlug}/${topicSlug}/${noteSlug}`;
}

export function findRevisionNote(segments: string[]) {
  if (segments.length !== 3) return;
  const [unitSlug, topicSlug, noteSlug] = segments;
  const unit = units.find(item => item.slug === unitSlug);
  const topic = unit?.topics.find(item => item.slug === topicSlug);
  const note = topic?.notes.find(item => item.slug === noteSlug);
  if (unit && topic && note) return {unit, topic, note};
}
