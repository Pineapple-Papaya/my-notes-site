import { loadQuartzConfig, loadQuartzLayout } from "./quartz/plugins/loader/config-loader"
import { Apps } from "./scripts/apps"

const config = await loadQuartzConfig()
config.plugins.emitters.push(Apps()) // 独立网站（apps/），见 DESIGN.md
export default config
export const layout = await loadQuartzLayout()
