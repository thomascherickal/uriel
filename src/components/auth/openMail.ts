import { invoke, isTauri } from '@tauri-apps/api/core';

/** A draft in the user's own mail app. Uriel has no mail server, so the user presses Send. */
export function recoveryMailto(email: string, code: string): string {
  const body = `Uriel recovery code: ${code}\n\nUse it with "Forgot PIN" to set a new PIN. Anyone with this code and your device can open your data, so keep it private.`;
  return `mailto:${encodeURIComponent(email)}?subject=${encodeURIComponent('Uriel recovery code')}&body=${encodeURIComponent(body)}`;
}

/** App windows ignore mailto links, so the installed app asks the system to open them. */
export function handleMailClick(event: { preventDefault: () => void }, url: string): void {
  if (!isTauri()) return;
  event.preventDefault();
  void invoke('plugin:opener|open_url', { url }).catch(() => window.alert('Could not open your email app. Copy the code instead.'));
}
