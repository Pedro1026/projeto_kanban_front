// Item do checklist de um card. A API usa nomes em português (texto, posicao, status);
// o service http traduz para estes nomes.
export type Subtask = {
  id: string;
  taskId: string;
  text: string;
  position: number;
  done: boolean;
};

// Indicador "2/5" mostrado no card.
export type ChecklistProgress = { done: number; total: number };
