import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { TaskCard } from './TaskCard'
import type { Task } from '../lib/types'

const task: Task = {
  id: 't1',
  title: 'Тестовая задача',
  note: 'детали',
  status: 'todo',
  priority: 'high',
  tags: ['дизайн'],
  due: null,
  order: 0,
  createdAt: 0,
  updatedAt: 0,
}

function setup(overrides: Partial<Task> = {}) {
  const onEdit = vi.fn()
  const onDelete = vi.fn()
  const onMove = vi.fn()
  render(
    <ul>
      <TaskCard
        task={{ ...task, ...overrides }}
        index={0}
        dragging={false}
        onEdit={onEdit}
        onDelete={onDelete}
        onMove={onMove}
        onDragStart={vi.fn()}
        onDragEnd={vi.fn()}
        onDropCard={vi.fn()}
      />
    </ul>,
  )
  return { onEdit, onDelete, onMove }
}

describe('TaskCard', () => {
  it('показывает заголовок, заметку и тег', () => {
    setup()
    expect(screen.getByText('Тестовая задача')).toBeInTheDocument()
    expect(screen.getByText('детали')).toBeInTheDocument()
    expect(screen.getByText('#дизайн')).toBeInTheDocument()
  })

  it('клик по заголовку открывает редактирование', async () => {
    const { onEdit } = setup()
    await userEvent.click(screen.getByRole('button', { name: 'Тестовая задача' }))
    expect(onEdit).toHaveBeenCalledWith(expect.objectContaining({ id: 't1' }))
  })

  it('в колонке «todo» кнопка «влево» отключена, «вправо» двигает в doing', async () => {
    const { onMove } = setup()
    expect(screen.getByRole('button', { name: 'В предыдущую колонку' })).toBeDisabled()
    await userEvent.click(screen.getByRole('button', { name: 'В следующую колонку' }))
    expect(onMove).toHaveBeenCalledWith('t1', 'doing', Number.MAX_SAFE_INTEGER)
  })

  it('кнопка удаления вызывает onDelete', async () => {
    const { onDelete } = setup()
    await userEvent.click(screen.getByRole('button', { name: 'Удалить' }))
    expect(onDelete).toHaveBeenCalledWith('t1')
  })
})
