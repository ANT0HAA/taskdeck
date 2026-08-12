import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach } from 'vitest'
import { describe, expect, it } from 'vitest'
import App from './App'
import { clearTasks, resetDBCache } from './lib/db'

beforeEach(async () => {
  resetDBCache()
  await clearTasks()
})

describe('App (интеграция)', () => {
  it('засевает демо-данные и показывает три колонки', async () => {
    render(<App />)
    expect(await screen.findByText('Свёрстать лендинг')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'К выполнению' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'В работе' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Готово' })).toBeInTheDocument()
  })

  it('поиск сужает выдачу по колонкам', async () => {
    render(<App />)
    await screen.findByText('Свёрстать лендинг')
    await userEvent.type(screen.getByLabelText('Поиск по задачам'), 'аналитика')
    await waitFor(() => {
      expect(screen.getByText('Подключить аналитику')).toBeInTheDocument()
      expect(screen.queryByText('Свёрстать лендинг')).not.toBeInTheDocument()
    })
  })

  it('кнопка «+ Задача» открывает модалку', async () => {
    render(<App />)
    await screen.findByText('Свёрстать лендинг')
    await userEvent.click(screen.getByRole('button', { name: '+ Задача' }))
    expect(screen.getByRole('heading', { name: 'Новая задача' })).toBeInTheDocument()
  })
})
