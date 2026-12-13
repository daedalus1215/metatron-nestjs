'use strict';
/**
 * Findings are attributed structurally: a violation appears on the city tower
 * and the layers file it names even when its display item does not begin with
 * a path — the no-upward item reads "why: from -> to", which the old
 * items-regex attribution silently missed.
 *
 * Fixture-free: an in-memory backend, like forbidden.test.js.
 */
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const scan = require('../src/scan');
const nestjs = require('../src/defaults/nestjs');
const { build } = require('../src/build');

const DTO = 'notes/apps/actions/update-note-action/update-note.dto.ts';
const SERVICE = 'notes/domain/services/note.service.ts';
const TREE = {
  [DTO]: 'export class UpdateNoteDto { name?: string; }\n',
  [SERVICE]: `import { UpdateNoteDto } from '../../apps/actions/update-note-action/update-note.dto';
export class NoteService { update(dto: UpdateNoteDto) { return dto; } }
`,
};

const cfg = Object.assign({}, nestjs, {
  name: 'attr', root: 'src', __dir: path.join(__dirname, 'fixtures', 'react-backend'),
  forbidden: [{ from: 'service', to: 'dto', why: 'The domain takes a DTO' }],
});

const payloadOf = (view) => {
  const out = fs.mkdtempSync(path.join(os.tmpdir(), 'metatron-attr-'));
  const l = console.log; console.log = () => {};
  try { build(scan(cfg, { files: TREE }), out, [view]); } finally { console.log = l; }
  const html = fs.readFileSync(path.join(out, view + '.html'), 'utf8');
  fs.rmSync(out, { recursive: true, force: true });
  const m = html.match(/<script id="[^"]+" type="application\/json">([\s\S]*?)<\/script>/);
  assert.ok(m, view + ' has no data payload');
  return JSON.parse(m[1]);
};

test('a no-upward violation reaches the city tower it belongs to', () => {
  const m = scan(cfg, { files: TREE });
  const upward = m.findings.find((f) => f.id === 'no-upward');
  // the display string the old regex attribution could never match
  assert.ok(upward.items[0].startsWith('The domain takes a DTO:'));

  const city = payloadOf('city');
  const tower = city.modules.find((x) => x.id === 'notes');
  assert.ok(tower, 'city payload has a notes tower');
  assert.ok(tower.findings.some((f) => f.id === 'no-upward'), 'the tower carries its deviation');
});

test('a no-upward violation flags the file in the layers view', () => {
  const layers = payloadOf('layers');
  const flagged = layers.nodes.find((n) => n.f === SERVICE);
  assert.ok(flagged, 'layers payload has the service file');
  assert.ok(flagged.w.length, 'the service file is flagged');
});

test('instances never reach the browser payload', () => {
  for (const view of ['city', 'layers']) {
    const p = payloadOf(view);
    assert.ok(p.findings.length, view + ' carries findings');
    assert.ok(p.findings.every((f) => !('instances' in f)), view + ' strips instances');
  }
});