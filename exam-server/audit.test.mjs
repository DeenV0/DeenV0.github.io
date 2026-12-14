import test from 'node:test'
import assert from 'node:assert/strict'
import {audit} from '../exam/audit.mjs'
import {parse} from '../exam/core.mjs'

const empty = {conflicts: [], duplicates: [], missing: []}
const q = (title, key, opts = [], ctx = '') => ({title, key, opts, ctx})

test('different letters across papers can represent the same answer', () => {
  const {items} = parse([
    ['Đề', 'Câu hỏi', 'A', 'B', 'Khóa'],
    ['01', '3 + 2', '5', '6', 'A'],
    ['02', '3 + 2', '6', '5', 'B'],
    ['03', '3 + 2', '5', '6', ''],
  ])
  const copy = structuredClone(items)
  assert.deepEqual(audit(items), {...empty, duplicates: [[0, 1, 2]], missing: [2]})
  assert.deepEqual(items, copy)
  items[1].key = 'A'
  assert.deepEqual(audit(items), {...empty, conflicts: [[0, 1, 2]], missing: [2]})
})

test('short answers, blanks, combined accents and line endings', () => {
  const items = [
    q('Tỉnh?', 'Huế', [], 'a\nb'), q('Biến?', 'X'), q('Khoá?', ''),
    q(' Tỉnh? ', 'Huế ', [], 'a\r\nb'), q('Biến?', 'x'), q('Khoá?', '  '),
    q('Số?', 0), q('Số?', '0'), q('Chọn', '', ['2', '4']), q('Chọn', 'B', ['2', '4'])
  ]
  assert.deepEqual(audit(items), {
    conflicts: [[1, 4]], duplicates: [[0, 3], [2, 5], [6, 7], [8, 9]], missing: [2, 5, 8]
  })
})

test('no fuzzy matching or delimiter collisions', () => {
  assert.deepEqual(audit([]), empty)
  assert.deepEqual(audit([
    q('F(x)', 'A', ['1', '2']), q('f(x)', 'A', ['1', '2']),
    q('F(x)', 'A', ['1', '2'], 'x = 2'), q('F(x)', 'A', ['1', '2'], 'x = 3'),
    q('F(x)', '1'), q('F(x)', 'A', ['1', '²']), q('F(x)', 'A', ['1', '−2']),
    q('A|B', '1', [], 'C'), q('A', '1', [], 'B|C'),
    q('x + y', 'A', ['x', 'y']), q('x + y', 'A', ['X', 'y']),
    q('x  + y', 'A', ['x', 'y'])
  ]), empty)
})

test('2,000 rows with shuffled A–F return a single stable group', () => {
  const items = Array.from({length: 2000}, (_, i) =>
    i % 2 ? q('Q', 'F', [...'654321']) : q('Q', 'A', [...'123456']))
  assert.deepEqual(audit(items), {...empty, duplicates: [[...items.keys()]]})
  items[1999].key = 'A'
  assert.deepEqual(audit(items), {...empty, conflicts: [[...items.keys()]]})
})
