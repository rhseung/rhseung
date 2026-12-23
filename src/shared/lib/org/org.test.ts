import { expect, test } from 'vite-plus/test';
import { orgInitial, splitOrg } from '.';

test('a trailing parenthesis is read as the alias of the organization', () => {
  expect(splitOrg('Aunion AI (GIST AiTeR)')).toEqual({ alias: 'GIST AiTeR', name: 'Aunion AI' });
  expect(splitOrg('GIST')).toEqual({ alias: undefined, name: 'GIST' });
});

test('the initial skips the shared GIST prefix', () => {
  expect(orgInitial('GIST 인포팀')).toBe('인');
  expect(orgInitial('대한민국 공군')).toBe('대');
});
