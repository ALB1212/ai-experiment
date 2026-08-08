import { describe, expect, it } from 'vitest';
import { WIN_LINES, applyMove, getStatus, newBoard, type Board } from './game';

function playMoves(indices: number[]): Board {
  return indices.reduce((board, i) => applyMove(board, i), newBoard());
}

describe('newBoard', () => {
  it('is 9 empty cells', () => {
    expect(newBoard()).toEqual(Array(9).fill(null));
  });
});

describe('getStatus — turn order', () => {
  it('starts with X', () => {
    expect(getStatus(newBoard())).toEqual({ kind: 'playing', turn: 'X' });
  });

  it('alternates X -> O -> X', () => {
    let board = newBoard();
    expect((getStatus(board) as { turn: string }).turn).toBe('X');
    board = applyMove(board, 0);
    expect((getStatus(board) as { turn: string }).turn).toBe('O');
    board = applyMove(board, 1);
    expect((getStatus(board) as { turn: string }).turn).toBe('X');
  });
});

describe('getStatus — win detection', () => {
  it.each(WIN_LINES)('detects a win on line %j', (a, b, c) => {
    // Build a board where X occupies the win line and O fills two
    // otherwise-unused cells, without X ever completing a different line first.
    const board: Board = newBoard();
    const others = [0, 1, 2, 3, 4, 5, 6, 7, 8].filter(
      (i) => i !== a && i !== b && i !== c,
    );
    board[a] = 'X';
    board[others[0]] = 'O';
    board[b] = 'X';
    board[others[1]] = 'O';
    board[c] = 'X';

    const status = getStatus(board);
    expect(status.kind).toBe('win');
    if (status.kind === 'win') {
      expect(status.winner).toBe('X');
      expect(status.line).toEqual([a, b, c]);
    }
  });

  it('detects an O win', () => {
    // X: 0,1,6 (no line)  O: 3,4,5 (middle row)
    const board = playMoves([0, 3, 1, 4, 6, 5]);
    const status = getStatus(board);
    expect(status).toEqual({ kind: 'win', winner: 'O', line: [3, 4, 5] });
  });
});

describe('getStatus — draw', () => {
  it('is a draw on a full board with no line', () => {
    // X O X
    // X O O
    // O X X
    const board = playMoves([0, 1, 2, 4, 3, 5, 7, 6, 8]);
    expect(getStatus(board)).toEqual({ kind: 'draw' });
  });
});

describe('applyMove', () => {
  it('places the current player mark', () => {
    const board = applyMove(newBoard(), 4);
    expect(board[4]).toBe('X');
  });

  it('rejects a move on an occupied cell', () => {
    const once = applyMove(newBoard(), 0);
    const twice = applyMove(once, 0);
    expect(twice).toBe(once);
  });

  it('rejects a move after the game has been won', () => {
    const board = playMoves([0, 3, 1, 4, 2]); // X wins top row
    expect(getStatus(board).kind).toBe('win');
    const after = applyMove(board, 8);
    expect(after).toBe(board);
  });

  it('does not mutate its input', () => {
    const board = newBoard();
    const snapshot = board.slice();
    applyMove(board, 0);
    expect(board).toEqual(snapshot);
  });
});
