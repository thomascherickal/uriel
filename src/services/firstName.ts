import type { UserProfile } from '../types';

/** The name to greet the user by: their preferred name, else the first word of their name. */
export function firstName(profile: Pick<UserProfile, 'name' | 'preferredName'>): string {
  const preferred = profile.preferredName?.trim();
  if (preferred) return preferred;
  return profile.name.trim().split(/\s+/)[0];
}

export function greetingFor(profile: Pick<UserProfile, 'name' | 'preferredName'>, now: Date = new Date()): string {
  const h = now.getHours();
  const part = h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
  const who = firstName(profile);
  return who ? `${part}, ${who}` : part;
}
