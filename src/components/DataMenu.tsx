import { useRef } from 'react'

interface Props {
  onExport: () => void
  onImportFile: (file: File) => void
  onLoadDemo: () => void
  onClear: () => void
}

/** Меню данных: экспорт/импорт JSON, демо-данные, очистка. */
export function DataMenu({ onExport, onImportFile, onLoadDemo, onClear }: Props) {
  const fileRef = useRef<HTMLInputElement>(null)
  const detailsRef = useRef<HTMLDetailsElement>(null)

  const close = () => detailsRef.current?.removeAttribute('open')

  const item =
    'block w-full rounded-lg px-3 py-2 text-left text-sm text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800'

  return (
    <details ref={detailsRef} className="relative">
      <summary
        aria-label="Меню данных"
        className="flex h-9 w-9 cursor-pointer list-none items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
      >
        ⋯
      </summary>
      <div className="absolute right-0 z-20 mt-1 w-52 rounded-xl border border-slate-200 bg-white p-1 shadow-lg dark:border-slate-700 dark:bg-slate-900">
        <button
          type="button"
          className={item}
          onClick={() => {
            onExport()
            close()
          }}
        >
          ⬇ Экспорт в JSON
        </button>
        <button
          type="button"
          className={item}
          onClick={() => fileRef.current?.click()}
        >
          ⬆ Импорт из JSON
        </button>
        <button
          type="button"
          className={item}
          onClick={() => {
            onLoadDemo()
            close()
          }}
        >
          ✨ Демо-данные
        </button>
        <div className="my-1 h-px bg-slate-100 dark:bg-slate-800" />
        <button
          type="button"
          className={`${item} text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-500/10`}
          onClick={() => {
            onClear()
            close()
          }}
        >
          🗑 Очистить всё
        </button>
      </div>
      <input
        ref={fileRef}
        type="file"
        accept="application/json,.json"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0]
          if (file) onImportFile(file)
          e.target.value = ''
          close()
        }}
      />
    </details>
  )
}
