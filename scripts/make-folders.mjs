// 在笔记库里建好「网站公开笔记」文件夹：考研四科、兴趣三门、读论文的每个方向各一个，里面按目录分好组。
// 用法：node scripts/make-folders.mjs   已经有的文件夹不动，也不会写进任何笔记。
import fs from "node:fs"
import path from "node:path"
import { AREAS } from "./topics.mjs"
import { PUBLIC_NOTES } from "./paths.mjs"

let made = 0
for (const area of AREAS.filter((a) => a.folder))
  for (const t of area.topics.filter((t) => t.folder)) // 独立网站（写了 app 的）没有文件夹
    for (const g of t.groups) {
      const dir = path.join(PUBLIC_NOTES, area.folder, t.folder, g)
      if (fs.existsSync(dir)) continue
      fs.mkdirSync(dir, { recursive: true })
      made++
    }
console.log(`✓ ${PUBLIC_NOTES}：新建了 ${made} 个文件夹`)
console.log("  这个文件夹里的笔记都会公开。不想公开的一篇，在属性里写 draft: true。")
console.log("  想加新项目，在「兴趣」或「考研」下新建一个文件夹，放进笔记就行。新的研究方向放在「读论文」下。")
