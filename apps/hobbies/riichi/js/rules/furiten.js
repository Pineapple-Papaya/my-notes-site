// 振听：听的牌里只要有一张犯规，就谁打的都不能荣，只能自摸。
// waits：听哪些牌；own：自己打过的牌（被鸣走的也算）；passedTurn：同巡放过的牌；passedRiichi：立直后放过的牌
export function furiten({ waits, own = [], passedTurn = [], passedRiichi = [] }) {
  const hit = (list) => waits.filter((k) => list.includes(k))
  for (const [why, list] of [["自己打过", own], ["立直后漏和", passedRiichi], ["同巡漏和", passedTurn]]) {
    const kinds = hit(list)
    if (kinds.length) return { why, kinds }
  }
  return null
}
