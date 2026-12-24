# Can Sophia get toys?

A one-page phone app. A rainbow fills up as Sophia earns it. When it is full, the
answer changes from SOON to YES.

- Tap the menu button (top right) to move the meter up or down.
- The meter has 10 steps. To change that, edit `STEPS` in `common.js`.
- The math page (`math.html`) gives word problems. Every 3 solved adds 1 to the rainbow.
  The problems are in `problems.js`: add a line to a list there to add a new one.
- The meter is saved on the phone it was changed on. It does not sync between phones.
- Add the page to your Home Screen before you start using it. The Home Screen app keeps
  its own copy of the meter, and iPhones can clear data for sites left unused in Safari.

There is no build step. `common.js` holds what both pages share.
Pushing to `main` publishes it with `.github/workflows/pages.yml`
(Settings > Pages > Source must be "GitHub Actions").

## Tests

`npm install`, then `npm test`. The tests check the word problems and tap through both pages.
They also run on GitHub for every push, and `main` is only published when they pass.
