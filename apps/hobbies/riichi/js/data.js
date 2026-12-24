// 课程、题目、术语都在 data/ 里，加内容不用改代码。
const cache = new Map()
export function load(file) {
  if (!cache.has(file))
    cache.set(file, fetch(`data/${file}`).then((r) => {
      if (!r.ok) throw new Error(`${file} ${r.status}`)
      return r.json()
    }).catch((e) => { cache.delete(file); throw e }))
  return cache.get(file)
}
