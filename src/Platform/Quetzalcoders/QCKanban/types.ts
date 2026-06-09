export type CQKanbanItem<TData> = {
  id: string | number
  columnKey: string | number
  data: TData
}

export type CQKanbanColumn = {
  key: string | number
  title?: string
}

export type CQKanbanProps<TData> = {
  columns: CQKanbanColumn[]
  defaultItems?: CQKanbanItem<TData>[]
}

export type QCKanbanItemMovedEvent<T> = {
  item: CQKanbanItem<T>
  fromColumn: CQKanbanColumn
  toColumn: CQKanbanColumn
}
