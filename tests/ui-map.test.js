const test = require('node:test'),
  assert = require('node:assert/strict'),
  fs = require('node:fs'),
  path = require('node:path');

const read = (file) => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');

test('the ui.js contributor map lists every section heading in source order', () => {
  const ui = read('Primordial/Web/js/ui.js'),
    contributing = read('CONTRIBUTING.md'),
    marker = '## Finding your way around `ui.js`',
    start = contributing.indexOf(marker);
  assert.notEqual(start, -1, 'the contributor map section exists');

  const map = contributing.slice(start + marker.length).split(/\n## /, 1)[0],
    sourceHeadings = [...ui.matchAll(/^\s*\/\/\s*-+\s*(.*?)\s*-+\s*$/gm)].map(([, title]) => title),
    mappedHeadings = [...map.matchAll(/^\|\s*`([^`]+)`\s*\|/gm)].map(([, title]) => title);

  assert.deepEqual(mappedHeadings, sourceHeadings);
});

test('every function in the map is in the section it is listed under', () => {
  const ui = read('Primordial/Web/js/ui.js').split(/^ *\/\/ -+ (.*?) -+$/m),
    rows = [...read('CONTRIBUTING.md').matchAll(/^\| `([^`]+)` +\|[^|]+\|([^|]+)\|$/gm)],
    wrong = [];
  let found = 0;
  for (const [, title, list] of rows) {
    const code = ui[ui.indexOf(title) + 1];
    for (const [, name] of list.matchAll(/`(\w+)\(\)`/g)) {
      found++;
      if (!new RegExp(`^  (async )?(function ${name}\\(|(const|let) ${name} =)`, 'm').test(code))
        wrong.push(`${name}() is not under "${title}"`);
    }
  }
  assert.ok(found > 30);
  assert.deepEqual(wrong, []);
});
