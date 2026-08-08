export type Player = 'X' | 'O';
export type Cell = Player | null;
export type Board = Cell[];

export type Status =
  | { kind: 'playing'; turn: Player }
  | { kind: 'win'; winner: Player; line: [number, number, number] }
  | { kind: 'draw' };

export const WIN_LINES: [number, number, number][] = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

export function newBoard(): Board {
  return Array(9).fill(null);
}

export function getStatus(board: Board): Status {
  for (const line of WIN_LINES) {
    const [a, b, c] = line;
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return { kind: 'win', winner: board[a] as Player, line };
    }
  }
  if (board.every((cell) => cell !== null)) {
    return { kind: 'draw' };
  }
  const filled = board.filter((cell) => cell !== null).length;
  return { kind: 'playing', turn: filled % 2 === 0 ? 'X' : 'O' };
}

export function applyMove(board: Board, index: number): Board {
  const status = getStatus(board);
  if (status.kind !== 'playing' || board[index] !== null) {
    return board;
  }
  const next = board.slice();
  next[index] = status.turn;
  return next;
}
