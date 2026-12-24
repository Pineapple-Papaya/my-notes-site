// 今天这一手：按日期轮着来，同一天大家看到的是同一题。漏了哪天都没关系。
import { load } from "./data.js"
import { daysBetween, today } from "./store.js"

export async function dailyItem(day = today()) {
  const list = await load("daily.json"), n = list.length
  return list[((daysBetween("2026-12-22", day) % n) + n) % n]
}
