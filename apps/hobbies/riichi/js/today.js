// 今天这一手：每天一个局面，一分钟做完。答完能看见另外两种打法各走到哪里。漏了哪天都没关系。
import { dailyItem } from "./daily.js"
import { back } from "./lesson.js"
import { Quiz } from "./quiz.js"
import { addDays, keep, saveAnswer, state, today } from "./store.js"

export async function page(app, { id, carry }) {
  const day = id && id <= today() ? id : today(), item = await dailyItem(day), saved = state().daily[day], [, m, d] = day.split("-").map(Number)
  app.innerHTML = `<div class="drill"><div class="lesson-top">${back("#/", "回到牌桌")}<p class="where">${m} 月 ${d} 日</p></div><header><h1 tabindex="-1">${day === today() ? "今天这一手" : "那天这一手"}</h1></header><div class="room"></div><p class="past"></p></div>`
  const quiz = new Quiz(app.querySelector(".room"), {
    tools: false,
    onAnswer: ({ right, picks, secs }) => {
      if (!saved) {
        keep((s) => (s.daily[day] = { id: item.id, t: picks, r: right ? 1 : 0 }))
        saveAnswer({ k: "daily", g: "hand", right, secs, item: null, count: false })
      }
      app.querySelector(".past").innerHTML = `<a class="link" href="#/today/${addDays(day, -1)}">前一天那一手</a>`
    },
  })
  await quiz.show(item, { given: carry?.t ?? saved?.t, intro: true })
  return { title: "今天这一手", destroy: () => quiz.destroy() }
}
