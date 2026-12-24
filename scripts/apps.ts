// apps/ 里是自己成一个网站的栏目，原样发布到网站的同一个位置：apps/hobbies/go/index.html → /hobbies/go/。
// Quartz 先写完笔记页面，再跑这里，所以同一个地址以 apps/ 里的为准。那一页笔记（scripts/topics.mjs 生成）只给目录、搜索和站点地图用。
// 不能放进 content/：同步笔记时会清空重写，Quartz 还会去掉 .html 扩展名。
import fs from "node:fs"
import { QuartzEmitterPlugin } from "../quartz/plugins/types"

export const Apps: QuartzEmitterPlugin = () => ({
  name: "Apps",
  async emit({ argv }) {
    await fs.promises.cp("apps", argv.output, { recursive: true })
    return []
  },
})
