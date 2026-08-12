import { useState } from 'react'
import { columnTasks } from '../lib/board'
import { STATUSES, type Status, type Task } from '../lib/types'
import { Column } from './Column'

interface Props {
  tasks: Task[]
  visibleIds: Set<string> | null
  onEdit: (task: Task) => void
  onDelete: (id: string) => void
  onMove: (id: string, toStatus: Status, toIndex: number) => void
  onAdd: (status: Status) => void
}

const END = Number.MAX_SAFE_INTEGER

export function Board({ tasks, visibleIds, onEdit, onDelete, onMove, onAdd }: Props) {
  const [dragId, setDragId] = useState<string | null>(null)
  const isVisible = (id: string) => visibleIds === null || visibleIds.has(id)

  return (
    <div className="grid gap-4 md:grid-cols-3">
      {STATUSES.map((s) => (
        <Column
          key={s.key}
          status={s.key}
          title={s.title}
          tasks={columnTasks(tasks, s.key)}
          isVisible={isVisible}
          dragId={dragId}
          onDragStart={setDragId}
          onDragEnd={() => setDragId(null)}
          onDropColumn={() => {
            if (dragId) onMove(dragId, s.key, END)
            setDragId(null)
          }}
          onDropCard={(index) => {
            if (dragId) onMove(dragId, s.key, index)
            setDragId(null)
          }}
          onEdit={onEdit}
          onDelete={onDelete}
          onMove={onMove}
          onAdd={() => onAdd(s.key)}
        />
      ))}
    </div>
  )
}
