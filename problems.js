// The word problems. Each template is reused with new names and numbers every time.
//
// In a template, {x} and {y} are the two parts and {t} is the total (x + y = t).
// {Name} is a child and {Pal} is a second child. For the first child, {she}/{She} is she or he,
// {her} is her or him ("gave her two"), and {her2} is her or his ("her mom").
// The kind of problem decides which number is missing:
//   sum      x + y = ?    two groups put together
//   grow     x + ? = t    some more came
//   left     t - y = ?    some went away
//   gave     t - ? = x    some went away, but how many?
//   compare  t - x = ?    how many more, or how many fewer
const MathProblems = (() => {
  const TEMPLATES = {
    sum: [
      '{Name} has {x} red balloons and {y} blue balloons. How many balloons does {she} have in all?',
      'There are {x} ducks in the pond. {y} more ducks swim over. How many ducks are in the pond now?',
      '{Name} picked {x} flowers. Then {she} picked {y} more. How many flowers did {she} pick?',
      '{Name} read {x} pages before lunch and {y} pages after lunch. How many pages did {she} read?',
      '{x} kids are on the swings. {y} kids are on the slide. How many kids are there in all?',
      '{Name} baked {x} cookies. {Pal} baked {y} cookies. How many cookies did they bake together?',
      '{Name} found {x} shells at the beach. {Pal} found {y} shells. How many shells do they have together?',
      'A farm has {x} brown cows and {y} white cows. How many cows are on the farm?',
      '{Name} had {x} stickers. {Pal} gave {her} {y} more. How many stickers does {Name} have now?',
      '{x} birds sat in a tree. {y} more birds came. How many birds are in the tree now?',
      '{Name} has {x} crayons on the table and {y} crayons in a box. How many crayons does {she} have?',
      '{Name} jumped {x} times. Then {she} jumped {y} more times. How many times did {she} jump?',
      'A bunny ate {x} carrots in the morning and {y} carrots at night. How many carrots did it eat?',
    ],
    grow: [
      '{Name} had {x} toy cars. {She} got some more for {her2} birthday. Now {she} has {t} toy cars. How many did {she} get?',
      '{x} frogs sat on a log. Some more frogs hopped on. Now there are {t} frogs. How many frogs hopped on?',
      '{Name} had {x} beads. {Pal} gave {her} some more. Now {Name} has {t} beads. How many beads did {Pal} give?',
      '{Name} needs {t} blocks to build a castle. {She} has {x} blocks. How many more blocks does {she} need?',
      'There were {x} kids at the party. Then more kids came. Now there are {t} kids. How many kids came?',
      '{Name} saw {x} stars in the sky. Later {she} saw some more. {She} saw {t} stars in all. How many did {she} see later?',
      'A hen had {x} eggs. She laid some more. Now she has {t} eggs. How many more did she lay?',
      '{Name} wants to read {t} books. {She} has read {x} books so far. How many more books are left to read?',
      '{Name} put {x} cherries in a bowl. {Pal} put in some more. Now the bowl has {t} cherries. How many did {Pal} put in?',
      'There are {t} pets at the pet show. {x} are dogs. The rest are cats. How many are cats?',
    ],
    left: [
      '{Name} had {t} grapes. {She} ate {y} of them. How many grapes are left?',
      'There were {t} fish in the pond. {y} fish swam away. How many fish are still there?',
      '{Name} had {t} balloons. {y} of them popped. How many balloons does {she} have now?',
      '{t} birds sat on a fence. {y} birds flew away. How many birds are left?',
      '{Name} made {t} cupcakes. {She} gave {y} to {her2} friends. How many cupcakes are left?',
      '{t} kids were on the bus. {y} kids got off. How many kids are still on the bus?',
      '{Name} had {t} pennies. {She} spent {y} pennies on a treat. How many pennies does {she} have left?',
      'There were {t} apples on a tree. {y} apples fell off. How many apples are still on the tree?',
      '{Name} had {t} crackers. {She} shared {y} with {Pal}. How many crackers does {Name} have now?',
      '{t} snowmen stood in the park. {y} of them melted. How many snowmen are left?',
    ],
    gave: [
      '{Name} had {t} apples, but {she} gave some to {her2} mom. Now {she} has {x} apples. How many did {she} give away?',
      '{Name} had {t} strawberries. {She} ate some. Now {she} has {x} left. How many did {she} eat?',
      'There were {t} butterflies in the garden. Some flew away. Now there are {x}. How many flew away?',
      '{Name} had {t} markers. {She} lost some. Now {she} has {x} markers. How many did {she} lose?',
      '{t} ladybugs sat on a leaf. Some crawled away. {x} ladybugs are still there. How many crawled away?',
      '{Name} had {t} stickers. {She} gave some to {Pal}. Now {she} has {x} stickers. How many did {she} give to {Pal}?',
      'A shop had {t} teddy bears. It sold some. Now it has {x} teddy bears. How many did it sell?',
      '{Name} had {t} bubbles in the air. Some popped. Now there are {x} bubbles. How many popped?',
      'A squirrel had {t} nuts. It hid some. Now it has {x} nuts. How many nuts did it hide?',
      '{t} kids played tag. Some went home. Now {x} kids are playing. How many kids went home?',
    ],
    compare: [
      '{Name} has {t} dolls. {Pal} has {x} dolls. How many more dolls does {Name} have?',
      '{Name} picked {t} apples. {Pal} picked {x} apples. How many more apples did {Name} pick?',
      'There are {t} cats and {x} dogs. How many more cats are there than dogs?',
      '{Name} is {t} years old. {Pal} is {x} years old. How many years older is {Name}?',
      'A red train has {t} cars. A blue train has {x} cars. How many more cars does the red train have?',
      '{Name} has {x} seashells. {Pal} has {t} seashells. How many fewer seashells does {Name} have?',
      '{Name} scored {t} points. {Pal} scored {x} points. How many more points did {Name} score?',
      'There are {t} kids and {x} chairs. How many more chairs do they need?',
    ],
  };

  const SHE = { she: 'she', She: 'She', her: 'her', her2: 'her' };
  const HE = { she: 'he', She: 'He', her: 'him', her2: 'his' };
  const CHILDREN = [
    { name: 'Sophia', words: SHE }, { name: 'Sidney', words: SHE }, { name: 'Sterling', words: HE },
    { name: 'Yumi', words: SHE }, { name: 'Sienna', words: SHE },
  ];

  // Biggest total for the first, second and third problem of a set
  const MAX_TOTAL = [10, 14, 20];

  const between = (low, high) => low + Math.floor(Math.random() * (high - low + 1));
  const pick = (list) => list[between(0, list.length - 1)];
  function shuffle(list) {
    const mixed = [...list];
    for (let i = mixed.length - 1; i > 0; i--) {
      const j = between(0, i);
      [mixed[i], mixed[j]] = [mixed[j], mixed[i]];
    }
    return mixed;
  }

  function fill(kind, template, maxTotal) {
    // Compare problems draw one long row of dots, so keep those within 12
    const t = between(5, kind === 'compare' ? Math.min(12, maxTotal) : maxTotal);
    const y = between(Math.max(2, t - 12), Math.min(9, t - 2));
    const x = t - y;

    const child = pick(CHILDREN);
    const pal = pick(CHILDREN.filter((other) => other !== child));
    const words = { x, y, t, Name: child.name, Pal: pal.name, ...child.words };
    const text = template.replace(/\{(\w+)\}/g, (_, key) => words[key]);
    const answer = kind === 'sum' ? t : kind === 'left' ? x : y;
    const equation = {
      sum: [x, '+', y, t], grow: [x, '+', y, t],
      left: [t, '−', y, x], gave: [t, '−', y, x], compare: [t, '−', x, y],
    }[kind];
    const [a, sign, b, c] = equation;
    return { kind, template, text, x, y, t, answer, equation: `${a} ${sign} ${b} = ${c}` };
  }

  // Deals templates like a shuffled deck, so none repeats until all of that sort are used
  function createDeck() {
    const cards = (kinds) => shuffle(kinds.flatMap((kind) => TEMPLATES[kind].map((template) => [kind, template])));
    const sorts = { add: ['sum', 'grow'], subtract: ['left', 'gave', 'compare'] };
    const piles = { add: [], subtract: [] };
    let order = [];

    return {
      // position is 0, 1 or 2 within the set of three
      next(position) {
        // Every set has both adding and subtracting
        if (position === 0 || !order.length) order = shuffle(['add', 'subtract', pick(['add', 'subtract'])]);
        const sort = order.pop();
        if (!piles[sort].length) piles[sort] = cards(sorts[sort]);
        const [kind, template] = piles[sort].pop();
        return fill(kind, template, MAX_TOTAL[position]);
      },
    };
  }

  return { TEMPLATES, createDeck };
})();
