const fs = require('fs');
const path = require('path');
const { expect } = require('@playwright/test');

const source = fs.readFileSync(path.join(__dirname, '../problems.js'), 'utf8');
const MathProblems = new Function(`${source}; return MathProblems;`)();

const escape = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const MATCHERS = Object.entries(MathProblems.TEMPLATES).flatMap(([kind, templates]) =>
  templates.map((template) => {
    const keys = [];
    const pattern = template.split(/\{(\w+)\}/).map((part, i) => {
      if (i % 2 === 0) return escape(part);
      keys.push(part);
      return /^[xyt]$/.test(part) ? '(\\d+)' : '(\\w+)';
    }).join('');
    return { kind, keys, regex: new RegExp(`^${pattern}$`) };
  }));

// Works the answer out from the words on the screen, separately from the app's own math
function solve(text) {
  for (const { kind, keys, regex } of MATCHERS) {
    const match = text.match(regex);
    if (!match) continue;
    const seen = Object.fromEntries(keys.map((key, i) => [key, Number(match[i + 1])]));
    if (kind === 'sum') return seen.x + seen.y;
    if (kind === 'left') return seen.t - seen.y;
    return seen.t - seen.x;
  }
  throw new Error(`No template matches: ${text}`);
}

// The math page ignores taps for a moment after the screen changes
const settle = (page) => page.waitForTimeout(500);

async function enter(page, number) {
  await settle(page);
  for (const digit of String(number)) await page.locator(`[data-key="${digit}"]`).tap();
  await page.locator('#check').tap();
}

async function solveOne(page) {
  const answer = solve(await page.locator('#problem').textContent());
  await enter(page, answer);
  await expect(page.locator('#next')).toBeVisible();
}

async function solveSet(page) {
  for (let i = 0; i < 3; i++) {
    await solveOne(page);
    await settle(page);
    await page.locator('#next').tap();
  }
  await expect(page.locator('#finishView')).toBeVisible();
}

// Opens a page with the rainbow already at a level
async function openAt(page, url, level) {
  await page.goto('/icons/icon-192.png');
  await page.evaluate((n) => localStorage.setItem('sophia-toy-meter', n), level);
  await page.goto(url);
}

const savedLevel = (page) => page.evaluate(() => localStorage.getItem('sophia-toy-meter'));

module.exports = { MathProblems, solve, settle, enter, solveOne, solveSet, openAt, savedLevel };
