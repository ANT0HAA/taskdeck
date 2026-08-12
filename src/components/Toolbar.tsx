import { PRIORITIES, type Priority } from '../lib/types'
import { isFilterActive, type FilterState } from '../lib/filters'

interface Props {
  filter: FilterState
  onFilter: (f: FilterState) => void
  tags: string[]
  visibleCount: number
  totalCount: number
  onAdd: () => void
}

export function Toolbar({ filter, onFilter, tags, visibleCount, totalCount, onAdd }: Props) {
  const active = isFilterActive(filter)

  const toggleTag = (tag: string) => {
    const has = filter.tags.includes(tag)
    onFilter({ ...filter, tags: has ? filter.tags.filter((t) => t !== tag) : [...filter.tags, tag] })
  }

  return (
    <div className="mb-4 space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative min-w-[12rem] flex-1">
          <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" aria-hidden="true">
            ⌕
          </span>
          <input
            type="search"
            value={filter.query}
            onChange={(e) => onFilter({ ...filter, query: e.target.value })}
            placeholder="Поиск по задачам…"
            aria-label="Поиск по задачам"
            className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100"
          />
        </div>

        <select
          value={filter.priority}
          onChange={(e) => onFilter({ ...filter, priority: e.target.value as Priority | 'all' })}
          aria-label="Фильтр по приоритету"
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100"
        >
          <option value="all">Любой приоритет</option>
          {PRIORITIES.map((p) => (
            <option key={p.key} value={p.key}>
              {p.title}
            </option>
          ))}
        </select>

        <button
          type="button"
          onClick={onAdd}
          className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500 focus-visible:ring-2 focus-visible:ring-indigo-400"
        >
          + Задача
        </button>
      </div>

      {(tags.length > 0 || active) && (
        <div className="flex flex-wrap items-center gap-1.5">
          {tags.map((tag) => {
            const on = filter.tags.includes(tag)
            return (
              <button
                key={tag}
                type="button"
                onClick={() => toggleTag(tag)}
                aria-pressed={on}
                className={[
                  'rounded-full px-2.5 py-1 text-xs font-medium transition',
                  on
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700',
                ].join(' ')}
              >
                #{tag}
              </button>
            )
          })}
          {active && (
            <button
              type="button"
              onClick={() => onFilter({ query: '', tags: [], priority: 'all' })}
              className="ml-1 text-xs text-slate-500 underline hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200"
            >
              Сбросить · {visibleCount} из {totalCount}
            </button>
          )}
        </div>
      )}
    </div>
  )
}
