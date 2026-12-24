// 站外任务卡：每场只练一件事，正面就写这一件事。
export const taskCard = (level) => level.task ? `<aside class="task"><p class="task-top">${level.name}　站外只练一件事</p><p class="task-text">${level.task.text}</p><a class="link" href="#/outside/new-${level.id}">打完记一场</a></aside>` : ""
