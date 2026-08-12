import { useRegisterSW } from 'virtual:pwa-register/react'

/** Тосты жизненного цикла Service Worker: «готово офлайн» и «доступно обновление». */
export function UpdatePrompt() {
  const {
    offlineReady: [offlineReady, setOfflineReady],
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW()

  if (!offlineReady && !needRefresh) return null

  return (
    <div className="fixed bottom-4 right-4 z-50 max-w-xs rounded-xl border border-slate-200 bg-white p-3 text-sm shadow-lg dark:border-slate-700 dark:bg-slate-900">
      {needRefresh ? (
        <>
          <p className="text-slate-700 dark:text-slate-200">Доступна новая версия приложения.</p>
          <div className="mt-2 flex gap-2">
            <button
              type="button"
              onClick={() => void updateServiceWorker(true)}
              className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-500"
            >
              Обновить
            </button>
            <button
              type="button"
              onClick={() => setNeedRefresh(false)}
              className="rounded-lg px-3 py-1.5 text-xs font-medium text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              Позже
            </button>
          </div>
        </>
      ) : (
        <div className="flex items-center justify-between gap-3">
          <p className="text-slate-700 dark:text-slate-200">Готово к работе офлайн ✓</p>
          <button
            type="button"
            onClick={() => setOfflineReady(false)}
            className="rounded-lg px-2 py-1 text-xs font-medium text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            ОК
          </button>
        </div>
      )}
    </div>
  )
}
