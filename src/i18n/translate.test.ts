import en from './en.json';
import tr from './tr.json';
import { translate } from './translate';

const placeholders = (text: string) => (text.match(/\{\w+\}/g) ?? []).sort();

it('has the same keys and placeholders in every language', () => {
  expect(Object.keys(en).sort()).toEqual(Object.keys(tr).sort());

  for (const key of Object.keys(tr) as (keyof typeof tr)[]) {
    expect(placeholders(en[key])).toEqual(placeholders(tr[key]));
  }
});

it('fills placeholders', () => {
  expect(translate('en', 'playerForm.deleteTitle', { name: 'Ada' })).toBe('Delete Ada?');
  expect(translate('tr', 'playerForm.nameHint', { max: 16 })).toBe('En fazla 16 karakter');
});
