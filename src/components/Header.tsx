import { DataMenu } from './DataMenu'
import type { Theme } from '../lib/useTheme'

interface Props {
  online: boolean
  theme: Theme
  onToggleTheme: () => void
  canInstall: boolean
  onInstall: () => void
  onExport: () => void
  onImportFile: (file: File) => void
  onLoadDemo: () => void
  onClear: () => void
}

export function Header({
  online,
  theme,
  onToggleTheme,
  canInstall,
  onInstall,
  onExport,
  onImportFile,
  onLoadDemo,
  onClear,
}: Props) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/80 backdrop-blur dark:border-slate-800 dark:bg-slate-950/80">
      <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3">
        <a href="." className="flex items-center gap-2" aria-label="TaskDeck">
          <img src="icon.svg" alt="" className="h-8 w-8 rounded-lg" width={32} height={32} />
          <span className="text-lg font-bold tracking-tight text-slate-800 dark:text-slate-100">
            TaskDeck
          </span>
        </a>

        <span
          className={[
            'ml-1 hidden items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium sm:inline-flex',
            online
              ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300'
              : 'bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300',
          ].join(' ')}
          title={online ? 'Есть сеть' : 'Нет сети — приложение работает офлайн'}
        >
          <span
            className={`h-1.5 w-1.5 rounded-full ${online ? 'bg-emerald-500' : 'bg-amber-500'}`}
            aria-hidden="true"
          />
          {online ? 'Онлайн' : 'Офлайн'}
        </span>

        <div className="ml-auto flex items-center gap-1">
          {canInstall && (
            <button
              type="button"
              onClick={onInstall}
              className="mr-1 rounded-lg bg-indigo-600 px-3 py-1.5 text-sm font-semibold text-white hover:bg-indigo-500"
            >
              Установить
            </button>
          )}
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Светлая тема' : 'Тёмная тема'}
            title={theme === 'dark' ? 'Светлая тема' : 'Тёмная тема'}
            className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            {theme === 'dark' ? '☀' : '☾'}
          </button>
          <DataMenu
            onExport={onExport}
            onImportFile={onImportFile}
            onLoadDemo={onLoadDemo}
            onClear={onClear}
          />
        </div>
      </div>
    </header>
  )
}
