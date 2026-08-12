import { countTasks, putTasks } from './db'
import type { Task } from './types'

/** Демо-задачи для первого запуска — показывают все три колонки и приоритеты. */
export function demoTasks(now: number): Task[] {
  const base: Array<Omit<Task, 'id' | 'order' | 'createdAt' | 'updatedAt'>> = [
    {
      title: 'Свёрстать лендинг',
      note: 'Hero, преимущества, форма подписки. Адаптив под мобильные.',
      status: 'doing',
      priority: 'high',
      tags: ['дизайн', 'frontend'],
      due: null,
    },
    {
      title: 'Подключить аналитику',
      note: 'События кликов и просмотров, dashboard.',
      status: 'todo',
      priority: 'medium',
      tags: ['аналитика'],
      due: null,
    },
    {
      title: 'Написать тесты API',
      note: 'Покрыть auth и корзину, цель — 80%.',
      status: 'todo',
      priority: 'high',
      tags: ['backend', 'тесты'],
      due: null,
    },
    {
      title: 'Собрать пресс-кит',
      note: 'Логотипы, скриншоты, короткое описание.',
      status: 'todo',
      priority: 'low',
      tags: ['маркетинг'],
      due: null,
    },
    {
      title: 'Настроить CI',
      note: 'Линт, тесты и сборка на каждый пуш.',
      status: 'done',
      priority: 'medium',
      tags: ['devops'],
      due: null,
    },
    {
      title: 'Выбрать палитру',
      note: 'Основной, акцент, нейтральные. Проверить контраст.',
      status: 'done',
      priority: 'low',
      tags: ['дизайн'],
      due: null,
    },
  ]

  const perColumn: Record<string, number> = { todo: 0, doing: 0, done: 0 }
  return base.map((t, i) => ({
    ...t,
    id: `demo-${i + 1}`,
    order: perColumn[t.status]++,
    createdAt: now - (base.length - i) * 60_000,
    updatedAt: now - (base.length - i) * 60_000,
  }))
}

/** Заполнить БД демо-данными, если она пуста. Возвращает true, если засеяли. */
export async function seedIfEmpty(now: number): Promise<boolean> {
  if ((await countTasks()) > 0) return false
  await putTasks(demoTasks(now))
  return true
}
