import { CURATED_NAV } from './curatedNav';
import { CURATED_TOP } from './curatedTop';

const CURATED: Record<string, string> = { ...CURATED_NAV, ...CURATED_TOP };
export const CONTROL_SELECTOR = 'button, a[href], input, select, textarea, summary, [role="button"], [role="tab"], [role="menuitem"]';

const norm = (s: string | null | undefined): string => (s ?? '').replace(/\s+/g, ' ').trim().slice(0, 60);

export function kindOf(el: Element): string {
  const tag = el.tagName.toLowerCase();
  if (tag === 'select') return 'drop-down list';
  if (tag === 'textarea') return 'text area';
  if (tag === 'a') return 'link';
  if (tag === 'summary') return 'section header';
  if (el.getAttribute('role') === 'tab') return 'tab';
  if (tag !== 'input') return 'button';
  const type = (el as HTMLInputElement).type;
  return type === 'checkbox' || type === 'radio' ? type : 'text box';
}

/** The visible name of a control: its aria-label, its form label, its own text, placeholder or title. */
export function labelOf(el: Element): string {
  const own = norm(el.getAttribute('aria-label'));
  if (own) return own;
  const id = el.getAttribute('id');
  const forLabel = id ? el.ownerDocument.querySelector(`label[for="${CSS.escape(id)}"]`) : null;
  const wrapping = el.closest('label');
  return norm(forLabel?.textContent) || norm(wrapping?.textContent) || norm(el.textContent)
    || norm(el.getAttribute('placeholder')) || norm(el.getAttribute('title'));
}

const ACTION: Record<string, string> = {
  button: 'Press it, or focus it and hit Enter, to carry out this action on the screen you are viewing.',
  link: 'Follow it to open the page it points to; it never changes your saved data by itself.',
  'text box': 'Click into it and type the value you want; changes are saved to your vault shortly after you stop typing.',
  'text area': 'Click into it and write freely; longer notes are fine, and what you type is saved to your vault.',
  'drop-down list': 'Open it and choose one of the options; the screen updates straight away to match your choice.',
  checkbox: 'Tick it to switch the option on and untick it to switch it off; the change applies immediately.',
  radio: 'Select it to choose this option instead of the others in the same group; the change applies immediately.',
  tab: 'Select it to switch to this view without losing anything you have entered in the other views.',
  'section header': 'Click it to open or close this section so you can see more detail or keep the screen tidy.',
};
const TAIL = 'Everything stays on your own device, most changes can be undone, and you can switch these helper tips off at any time in Settings.';

/** Help text of 30 or more words for any control: hand-written when we have it, otherwise built from its name and type. */
export function tipFor(el: Element): string {
  const label = labelOf(el);
  const curated = CURATED[label.toLowerCase()];
  if (curated) return curated;
  const kind = kindOf(el);
  const name = label ? `The "${label}" ${kind}.` : `This ${kind}.`;
  return `${name} ${ACTION[kind]} ${TAIL}`;
}
