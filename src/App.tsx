import { useMemo, useRef, useState } from 'react'
import { Board } from './components/Board'
import { ConfirmDialog } from './components/ConfirmDialog'
import { Header } from './components/Header'
import { TaskModal, type TaskFormValue } from './components/TaskModal'
import { Toast, type ToastData, type ToastKind } from './components/Toast'
import { Toolbar } from './components/Toolbar'
import { serializeBackup } from './lib/backup'
import { allTags, EMPTY_FILTER, filterTasks, isFilterActive, type FilterState } from './lib/filters'
import { useInstallPrompt } from './lib/useInstallPrompt'
import { useOnline } from './lib/useOnline'
import { useTasks } from './lib/useTasks'
import { useTheme } from './lib/useTheme'
import type { Status, Task } from './lib/types'

type Confirm = { kind: 'deleteTask'; id: string; title: string } | { kind: 'clear' } | null

export default function App() {
  const api = useTasks()
  const { theme, toggle } = useTheme()
  const online = useOnline()
  const { canInstall, promptInstall } = useInstallPrompt()

  const [filter, setFilter] = useState<FilterState>(EMPTY_FILTER)
  const [modalTask, setModalTask] = useState<Task | null>(null)
  const [modalStatus, setModalStatus] = useState<Status>('todo')
  const [modalOpen, setModalOpen] = useState(false)
  const [confirm, setConfirm] = useState<Confirm>(null)
  const [toast, setToast] = useState<ToastData | null>(null)
  const toastTimer = useRef<number | undefined>(undefined)

  const showToast = (message: string, kind: ToastKind = 'info') => {
    window.clearTimeout(toastTimer.current)
    setToast({ message, kind })
    toastTimer.current = window.setTimeout(() => setToast(null), 3200)
  }

  const tags = useMemo(() => allTags(api.tasks), [api.tasks])
  const active = isFilterActive(filter)
  const visibleIds = useMemo(
    () => (active ? new Set(filterTasks(api.tasks, filter).map((t) => t.id)) : null),
    [api.tasks, filter, active],
  )

  const openNew = (status: Status) => {
    setModalTask(null)
    setModalStatus(status)
    setModalOpen(true)
  }
  const openEdit = (task: Task) => {
    setModalTask(task)
    setModalOpen(true)
  }
  const submitModal = (value: TaskFormValue) => {
    if (modalTask) {
      api.update(modalTask.id, value)
    } else {
      api.create(value)
    }
    setModalOpen(false)
  }

  const doExport = () => {
    const blob = new Blob([serializeBackup(api.tasks, Date.now())], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'taskdeck-backup.json'
    a.click()
    URL.revokeObjectURL(url)
    showToast('Экспортировано в JSON', 'success')
  }

  const doImportFile = async (file: File) => {
    try {
      const text = await file.text()
      const count = await api.importJSON(text)
      setFilter(EMPTY_FILTER)
      showToast(`Импортировано задач: ${count}`, 'success')
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Не удалось импортировать файл', 'error')
    }
  }

  const doLoadDemo = async () => {
    await api.loadDemo()
    setFilter(EMPTY_FILTER)
    showToast('Загружены демо-данные', 'success')
  }

  const confirmMessage =
    confirm?.kind === 'clear'
      ? 'Все задачи будут удалены безвозвратно. Продолжить?'
      : `Удалить задачу «${confirm?.kind === 'deleteTask' ? confirm.title : ''}»?`

  const runConfirm = () => {
    if (confirm?.kind === 'deleteTask') {
      api.remove(confirm.id)
      showToast('Задача удалена', 'info')
    } else if (confirm?.kind === 'clear') {
      void api.clearAll()
      showToast('Доска очищена', 'info')
    }
    setConfirm(null)
  }

  return (
    <div className="flex min-h-full flex-col bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <Header
        online={online}
        theme={theme}
        onToggleTheme={toggle}
        canInstall={canInstall}
        onInstall={() => void promptInstall()}
        onExport={doExport}
        onImportFile={(f) => void doImportFile(f)}
        onLoadDemo={() => void doLoadDemo()}
        onClear={() => setConfirm({ kind: 'clear' })}
      />

      {!online && (
        <div className="bg-amber-500/10 px-4 py-2 text-center text-xs text-amber-700 dark:text-amber-300">
          Нет сети — вы работаете офлайн. Изменения сохраняются локально и будут на месте.
        </div>
      )}

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-5">
        <Toolbar
          filter={filter}
          onFilter={setFilter}
          tags={tags}
          visibleCount={visibleIds ? visibleIds.size : api.tasks.length}
          totalCount={api.tasks.length}
          onAdd={() => openNew('todo')}
        />

        {api.loading ? (
          <p className="py-20 text-center text-sm text-slate-400">Загрузка доски…</p>
        ) : (
          <Board
            tasks={api.tasks}
            visibleIds={visibleIds}
            onEdit={openEdit}
            onDelete={(id) => {
              const t = api.tasks.find((x) => x.id === id)
              setConfirm({ kind: 'deleteTask', id, title: t?.title ?? '' })
            }}
            onMove={api.move}
            onAdd={openNew}
          />
        )}
      </main>

      <footer className="mx-auto w-full max-w-6xl px-4 py-6 text-center text-xs text-slate-400 dark:text-slate-500">
        Данные хранятся только в вашем браузере (IndexedDB). Приложение работает офлайн и ставится как
        программа. · <span className="whitespace-nowrap">TaskDeck</span>
      </footer>

      <TaskModal
        open={modalOpen}
        task={modalTask}
        presetStatus={modalStatus}
        onClose={() => setModalOpen(false)}
        onSubmit={submitModal}
      />
      <ConfirmDialog
        open={confirm !== null}
        title={confirm?.kind === 'clear' ? 'Очистить доску' : 'Удалить задачу'}
        message={confirmMessage}
        confirmLabel={confirm?.kind === 'clear' ? 'Очистить всё' : 'Удалить'}
        onConfirm={runConfirm}
        onCancel={() => setConfirm(null)}
      />
      <Toast toast={toast} />
    </div>
  )
}
