const { test, expect } = require('@playwright/test');
const { MathProblems, solve } = require('./helpers');

const NAMES = ['Sophia', 'Sidney', 'Sterling', 'Yumi', 'Sienna'];

// Problems are random, so check a lot of them
const sets = Array.from({ length: 5000 }, () => {
  const deck = MathProblems.createDeck();
  return [0, 1, 2].map((position) => deck.next(position));
});
const problems = sets.flat();
const failing = (isWrong) => problems.filter(isWrong).slice(0, 3).map((p) => p.text);

test('the answer matches the words and the number sentence', () => {
  expect(failing((p) => p.answer !== solve(p.text))).toEqual([]);
  expect(failing((p) => {
    const [, a, sign, b, total] = p.equation.match(/^(\d+) ([+−]) (\d+) = (\d+)$/);
    return (sign === '+' ? +a + +b : a - b) !== +total || ![a, b, total].includes(String(p.answer));
  })).toEqual([]);
});

test('numbers suit 1st grade', () => {
  expect(failing((p) => p.x < 2 || p.y < 2 || p.t > 20 || p.x + p.y !== p.t)).toEqual([]);
  expect(Math.max(...sets.map(([first]) => first.t))).toBeLessThanOrEqual(10);
});

test('every blank is filled in', () => {
  expect(failing((p) => /[{}]|undefined|NaN/.test(p.text))).toEqual([]);
});

test('only the chosen names are used, all of them, and never one child twice', () => {
  const used = new Set();
  expect(failing((p) => {
    // Capitalized words that do not start a sentence must be names
    const capitals = [...p.text.matchAll(/(?<=[a-z0-9,] )[A-Z][a-z]+/g)].map(([word]) => word);
    const names = p.template.includes('{Name}')
      ? new RegExp(`^${p.template.replace(/[.?]/g, '\\$&').replace('{Name}', '(?<name>\\w+)')
        .replace('{Pal}', '(?<pal>\\w+)').replace(/\{\w+\}/g, '\\w+')}$`).exec(p.text).groups
      : {};
    const found = Object.values(names).filter(Boolean);
    found.forEach((name) => used.add(name));
    return [...capitals, ...found].some((name) => !NAMES.includes(name)) || (names.pal && names.pal === names.name);
  })).toEqual([]);
  expect([...used].sort()).toEqual([...NAMES].sort());
});

test('Sterling is he and everyone else is she', () => {
  expect(failing((p) => {
    if (!p.template.includes('{Name}')) return false;
    const first = p.text.match(new RegExp(NAMES.join('|')))[0];
    return (first === 'Sterling' ? /\b(she|her)\b/i : /\b(he|him|his)\b/i).test(p.text);
  })).toEqual([]);
});

test('every set has adding and subtracting, with no repeats', () => {
  for (const set of sets) {
    expect(new Set(set.map((p) => p.equation.includes('+'))).size).toBe(2);
    expect(new Set(set.map((p) => p.template)).size).toBe(3);
  }
});

test('every template gets used', () => {
  const all = Object.values(MathProblems.TEMPLATES).flat();
  expect(new Set(problems.map((p) => p.template)).size).toBe(all.length);
});
