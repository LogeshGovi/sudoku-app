import { act, renderHook, waitFor } from '@testing-library/react'
import { describe, expect, it, vi, type MockedFunction } from 'vitest'
import { fetchRandomPuzzle } from '../api'
import { useSudoku } from '../useSudoku'
import type { SudokuPuzzle } from '../types'

vi.mock('../api', () => ({
  fetchRandomPuzzle: vi.fn(),
}))

const mockPuzzle: SudokuPuzzle = {
  id: 1,
  title: 'Test Grid',
  difficulty: 'easy',
  description: 'Mock puzzle for unit tests.',
  author: 'Test Harness',
  clues: 40,
  puzzle: [
    5, 3, 0, 0, 7, 0, 0, 0, 0,
    6, 0, 0, 1, 9, 5, 0, 0, 0,
    0, 9, 8, 0, 0, 0, 0, 6, 0,
    8, 0, 0, 0, 6, 0, 0, 0, 3,
    4, 0, 0, 8, 0, 3, 0, 0, 1,
    7, 0, 0, 0, 2, 0, 0, 0, 6,
    0, 6, 0, 0, 0, 0, 2, 8, 0,
    0, 0, 0, 4, 1, 9, 0, 0, 5,
    0, 0, 0, 0, 8, 0, 0, 7, 9,
  ],
  solution: [
    5, 3, 4, 6, 7, 8, 9, 1, 2,
    6, 7, 2, 1, 9, 5, 3, 4, 8,
    1, 9, 8, 3, 4, 2, 5, 6, 7,
    8, 5, 9, 7, 6, 1, 4, 2, 3,
    4, 2, 6, 8, 5, 3, 7, 9, 1,
    7, 1, 3, 9, 2, 4, 8, 5, 6,
    9, 6, 1, 5, 3, 7, 2, 8, 4,
    2, 8, 7, 4, 1, 9, 6, 3, 5,
    3, 4, 5, 2, 8, 6, 1, 7, 9,
  ],
}

const mockedFetch = fetchRandomPuzzle as MockedFunction<typeof fetchRandomPuzzle>

describe('useSudoku', () => {
  beforeEach(() => {
    mockedFetch.mockResolvedValue(mockPuzzle)
  })

  afterEach(() => {
    vi.clearAllMocks()
  })

  it('fills an empty cell with a valid digit', async () => {
    const { result } = renderHook(() => useSudoku())
    await waitFor(() => expect(result.current.board).not.toBeNull())

    act(() => result.current.selectCell({ row: 0, col: 2 }))
    act(() => result.current.handleDigit(4))

    expect(result.current.board?.[0][2].value).toBe(4)
    expect(result.current.mistakes).toBe(0)
  })

  it('tracks mistakes when a wrong digit is placed', async () => {
    const { result } = renderHook(() => useSudoku())
    await waitFor(() => expect(result.current.board).not.toBeNull())

    act(() => result.current.selectCell({ row: 0, col: 2 }))
    act(() => result.current.handleDigit(9))

    expect(result.current.board?.[0][2].value).toBe(9)
    expect(result.current.mistakes).toBe(1)
  })

  it('clears a cell and removes penciled notes', async () => {
    const { result } = renderHook(() => useSudoku())
    await waitFor(() => expect(result.current.board).not.toBeNull())

    act(() => result.current.selectCell({ row: 0, col: 2 }))
    act(() => result.current.toggleNotesMode())
    act(() => result.current.handleDigit(9))
    act(() => result.current.toggleNotesMode())
    act(() => result.current.clearCell())

    expect(result.current.board?.[0][2].value).toBeNull()
    expect(result.current.board?.[0][2].notes).toHaveLength(0)
  })
})
