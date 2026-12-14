// Exact-content review for parsed banks. Keep case, math symbols and code indentation.
export const canonical = value => String(value ?? '').normalize('NFC').replace(/\r\n?/g, '\n').trim()

export function signature(item, options = item.opts.map(canonical)) {
  return JSON.stringify([canonical(item.title), canonical(item.ctx), options.sort()])
}

// Each index refers to the input order. Missing keys are independent of grouping.
export function audit(items) {
  const groups = new Map()
  const conflicts = [], duplicates = [], missing = []
  for (const [index, item] of items.entries()) {
    const options = item.opts.map(canonical)
    const key = canonical(item.key)
    // Decode before sorting. A and B can represent the same answer on two papers.
    const letter = key.length === 1 ? 'ABCDEF'.indexOf(key.toUpperCase()) : -1
    const answer = options.length ? options[letter] : key
    if (!answer) missing.push(index)
    // The imported options are untouched. core.mjs accepts at most six per question.
    const id = signature(item, options)
    let group = groups.get(id)
    if (!group) {
      group = {indices: [], answers: new Set()}
      groups.set(id, group)
    }
    group.indices.push(index)
    if (answer) group.answers.add(answer)
  }
  for (const {indices, answers} of groups.values()) {
    if (indices.length < 2) continue
    if (answers.size > 1) conflicts.push(indices)
    else duplicates.push(indices)
  }
  return {conflicts, duplicates, missing}
}
