import { describe, expect, it } from 'vitest';
import { CURATED_NAV } from '../../services/tooltips/curatedNav';
import { CURATED_TOP } from '../../services/tooltips/curatedTop';
import { kindOf, labelOf, tipFor } from '../../services/tooltips/describe';
import { NAV_GROUPS } from '../../components/shell/navHierarchy';

const words = (s: string) => s.trim().split(/\s+/).length;
const make = (html: string): Element => { document.body.innerHTML = html; return document.body.firstElementChild!; };

describe('tooltip text', () => {
  it('has 30 or more words in every hand-written tip', () => {
    for (const text of [...Object.values(CURATED_NAV), ...Object.values(CURATED_TOP)]) expect(words(text)).toBeGreaterThanOrEqual(30);
  });

  it('covers every sidebar destination with a hand-written tip', () => {
    for (const item of NAV_GROUPS.flatMap((g) => g.items)) expect(Boolean(CURATED_NAV[item.label.toLowerCase()])).toBe(true);
  });

  it('names the kind of control', () => {
    expect(kindOf(make('<select></select>'))).toBe('drop-down list');
    expect(kindOf(make('<textarea></textarea>'))).toBe('text area');
    expect(kindOf(make('<a href="#x">x</a>'))).toBe('link');
    expect(kindOf(make('<details><summary>s</summary></details>').firstElementChild!)).toBe('section header');
    expect(kindOf(make('<div role="tab"></div>'))).toBe('tab');
    expect(kindOf(make('<button></button>'))).toBe('button');
    expect(kindOf(make('<input type="checkbox">'))).toBe('checkbox');
    expect(kindOf(make('<input type="radio">'))).toBe('radio');
    expect(kindOf(make('<input type="text">'))).toBe('text box');
  });

  it('finds a label from aria-label, label[for], a wrapping label, text, placeholder or title', () => {
    expect(labelOf(make('<button aria-label=" Save  now "></button>'))).toBe('Save now');
    expect(labelOf(make('<label for="a">Your name</label><input id="a">').nextElementSibling!)).toBe('Your name');
    expect(labelOf(make('<label>Pick one <select></select></label>').firstElementChild!)).toBe('Pick one');
    expect(labelOf(make('<button>  Go </button>'))).toBe('Go');
    expect(labelOf(make('<input placeholder="Search here">'))).toBe('Search here');
    expect(labelOf(make('<input title="Hint">'))).toBe('Hint');
    expect(labelOf(make('<input>'))).toBe('');
    expect(labelOf(make('<input id="b">'))).toBe('');
  });

  it('writes 30 or more words for every control, with or without a name', () => {
    const html = ['<button>Save</button>', '<button></button>', '<a href="#x">Docs</a>', '<input type="text">', '<textarea></textarea>', '<select></select>', '<input type="checkbox">', '<input type="radio">', '<div role="tab">Tab</div>', '<details><summary>More</summary></details>'];
    for (const h of html) { const el = make(h); expect(words(tipFor(el.tagName === 'DETAILS' ? el.firstElementChild! : el))).toBeGreaterThanOrEqual(30); }
    expect(tipFor(make('<button>Save</button>'))).toContain('The "Save" button.');
    expect(tipFor(make('<button></button>'))).toContain('This button.');
  });

  it('prefers the hand-written tip when one exists', () => {
    expect(tipFor(make('<button>AI Hub</button>'))).toBe(CURATED_NAV['ai hub']);
  });
});
