import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { TaskModal } from './TaskModal'

describe('TaskModal', () => {
  it('создаёт задачу с заголовком и предустановленной колонкой', async () => {
    const onSubmit = vi.fn()
    render(
      <TaskModal open task={null} presetStatus="doing" onClose={vi.fn()} onSubmit={onSubmit} />,
    )

    await userEvent.type(screen.getByLabelText('Заголовок'), 'Позвонить клиенту')
    await userEvent.click(screen.getByRole('button', { name: 'Создать' }))

    expect(onSubmit).toHaveBeenCalledTimes(1)
    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({ title: 'Позвонить клиенту', status: 'doing', priority: 'medium' }),
    )
  })

  it('добавляет и убирает теги', async () => {
    const onSubmit = vi.fn()
    render(<TaskModal open task={null} presetStatus="todo" onClose={vi.fn()} onSubmit={onSubmit} />)

    await userEvent.type(screen.getByLabelText('Теги'), 'срочно')
    await userEvent.click(screen.getByRole('button', { name: 'Добавить' }))
    expect(screen.getByRole('button', { name: 'Убрать тег срочно' })).toBeInTheDocument()

    await userEvent.type(screen.getByLabelText('Заголовок'), 'Задача')
    await userEvent.click(screen.getByRole('button', { name: 'Создать' }))
    expect(onSubmit).toHaveBeenCalledWith(expect.objectContaining({ tags: ['срочно'] }))
  })

  it('закрытие по кнопке отмены', async () => {
    const onClose = vi.fn()
    render(<TaskModal open task={null} presetStatus="todo" onClose={onClose} onSubmit={vi.fn()} />)
    await userEvent.click(screen.getByRole('button', { name: 'Отмена' }))
    expect(onClose).toHaveBeenCalled()
  })
})
