import { test, expect } from '@playwright/test'

test.beforeEach(async ({ page }) => {
  // Чистая IndexedDB на каждый тест — детерминированные демо-данные.
  await page.goto('/')
  await page.evaluate(
    () => new Promise<void>((resolve) => {
      const req = indexedDB.deleteDatabase('taskdeck')
      req.onsuccess = req.onerror = req.onblocked = () => resolve()
    }),
  )
  await page.reload()
  await expect(page.getByRole('heading', { name: 'К выполнению' })).toBeVisible()
})

test('доска показывает три колонки с демо-данными', async ({ page }) => {
  await expect(page.getByRole('heading', { name: 'В работе' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Готово' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Свёрстать лендинг' })).toBeVisible()
})

test('создание задачи добавляет карточку', async ({ page }) => {
  await page.getByRole('button', { name: '+ Задача' }).click()
  await expect(page.getByRole('heading', { name: 'Новая задача' })).toBeVisible()
  await page.getByLabel('Заголовок').fill('Проверка E2E')
  await page.getByRole('button', { name: 'Создать' }).click()
  await expect(page.getByRole('button', { name: 'Проверка E2E' })).toBeVisible()
})

test('перемещение карточки сохраняется после перезагрузки', async ({ page }) => {
  const todo = page.getByRole('region', { name: /К выполнению/ })
  const doing = page.getByRole('region', { name: /В работе/ })

  const card = todo.locator('li', { hasText: 'Подключить аналитику' })
  await expect(card).toBeVisible()
  await card.getByRole('button', { name: 'В следующую колонку' }).click()

  // сразу переехала в «В работе»
  await expect(doing.getByRole('button', { name: 'Подключить аналитику' })).toBeVisible()

  // и осталась там после перезагрузки (IndexedDB)
  await page.reload()
  await expect(doing.getByRole('button', { name: 'Подключить аналитику' })).toBeVisible()
  await expect(todo.getByRole('button', { name: 'Подключить аналитику' })).toHaveCount(0)
})

test('офлайн-режим показывает баннер', async ({ page, context }) => {
  await context.setOffline(true)
  await expect(page.getByText('вы работаете офлайн')).toBeVisible()
  await context.setOffline(false)
  await expect(page.getByText('вы работаете офлайн')).toHaveCount(0)
})

test('поиск фильтрует задачи', async ({ page }) => {
  await page.getByLabel('Поиск по задачам').fill('аналитика')
  await expect(page.getByRole('button', { name: 'Подключить аналитику' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Свёрстать лендинг' })).toHaveCount(0)
})
