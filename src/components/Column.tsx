import { useState } from 'react'
import type { Status, Task } from '../lib/types'
import { TaskCard } from './TaskCard'

interface Props {
  status: Status
  title: string
  /** Полная колонка (отсортирована) — индексы нужны для перетаскивания. */
  tasks: Task[]
  isVisible: (id: string) => boolean
  dragId: string | null
  onDragStart: (id: string) => void
  onDragEnd: () => void
  onDropColumn: () => void
  onDropCard: (index: number) => void
  onEdit: (task: Task) => void
  onDelete: (id: string) => void
  onMove: (id: string, toStatus: Status, toIndex: number) => void
  onAdd: () => void
}

const accent: Record<Status, string> = {
  todo: 'bg-slate-400',
  doing: 'bg-amber-500',
  done: 'bg-emerald-500',
}

export function Column({
  status,
  title,
  tasks,
  isVisible,
  dragId,
  onDragStart,
  onDragEnd,
  onDropColumn,
  onDropCard,
  onEdit,
  onDelete,
  onMove,
  onAdd,
}: Props) {
  const [over, setOver] = useState(false)
  const visible = tasks.filter((t) => isVisible(t.id))

  return (
    <section
      aria-label={`Колонка «${title}»`}
      onDragOver={(e) => {
        e.preventDefault()
        if (dragId && !over) setOver(true)
      }}
      onDragLeave={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node)) setOver(false)
      }}
      onDrop={() => {
        onDropColumn()
        setOver(false)
      }}
      className={[
        'flex min-h-[8rem] flex-col rounded-2xl border p-3 transition',
        over
          ? 'border-indigo-400 bg-indigo-50/50 dark:border-indigo-500 dark:bg-indigo-500/10'
          : 'border-slate-200 bg-slate-100/60 dark:border-slate-800 dark:bg-slate-900/50',
      ].join(' ')}
    >
      <header className="mb-3 flex items-center justify-between px-1">
        <div className="flex items-center gap-2">
          <span className={`h-2.5 w-2.5 rounded-full ${accent[status]}`} aria-hidden="true" />
          <h2 className="text-sm font-semibold text-slate-700 dark:text-slate-200">{title}</h2>
          <span className="rounded-full bg-slate-200 px-2 py-0.5 text-xs text-slate-600 dark:bg-slate-700 dark:text-slate-300">
            {visible.length}
          </span>
        </div>
        <button
          type="button"
          aria-label={`Добавить задачу в «${title}»`}
          onClick={onAdd}
          className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-500 transition hover:bg-white hover:text-indigo-600 dark:hover:bg-slate-800"
        >
          +
        </button>
      </header>

      <ul className="flex flex-1 flex-col gap-2">
        {tasks.map((t, i) =>
          isVisible(t.id) ? (
            <TaskCard
              key={t.id}
              task={t}
              index={i}
              dragging={dragId === t.id}
              onEdit={onEdit}
              onDelete={onDelete}
              onMove={onMove}
              onDragStart={onDragStart}
              onDragEnd={onDragEnd}
              onDropCard={onDropCard}
            />
          ) : null,
        )}
        {visible.length === 0 && (
          <li className="rounded-xl border border-dashed border-slate-300 px-3 py-6 text-center text-xs text-slate-400 dark:border-slate-700">
            Пусто
          </li>
        )}
      </ul>

      <button
        type="button"
        onClick={onAdd}
        className="mt-2 rounded-lg px-2 py-1.5 text-left text-xs font-medium text-slate-500 transition hover:bg-white hover:text-indigo-600 dark:hover:bg-slate-800"
      >
        + Добавить задачу
      </button>
    </section>
  )
}
