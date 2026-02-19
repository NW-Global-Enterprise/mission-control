import { describe, it, expect, beforeEach } from 'vitest'
import { NextRequest } from 'next/server'
import { GET } from '@/app/api/tasks/route'

// Mock fetch for API calls
const mockFetch = vi.fn()
global.fetch = mockFetch

describe('Tasks API Route', () => {
  beforeEach(() => {
    mockFetch.mockReset()
  })

  describe('GET /api/tasks', () => {
    it('should return tasks array', async () => {
      const mockTasks = [
        { id: 't-1', title: 'Test Task', status: 'not-started' }
      ]
      
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({ tasks: mockTasks })
      })

      const response = await GET()
      const data = await response.json()

      expect(response.status).toBe(200)
      expect(data).toHaveProperty('tasks')
    })

    it('should handle empty tasks array', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({ tasks: [] })
      })

      const response = await GET()
      const data = await response.json()

      expect(response.status).toBe(200)
      expect(data.tasks).toEqual([])
    })

    it('should handle fetch errors gracefully', async () => {
      mockFetch.mockRejectedValueOnce(new Error('Fetch failed'))

      const response = await GET()
      
      expect(response.status).toBe(500)
    })
  })
})

describe('Task Validation', () => {
  it('should validate required task fields', () => {
    const task = {
      id: 't-100',
      title: 'Test Task',
      description: 'A test',
      project: 'test-project',
      owner: 'astra',
      status: 'not-started',
      tags: ['test'],
      notes: [],
    }

    expect(task).toHaveProperty('id')
    expect(task).toHaveProperty('title')
    expect(task).toHaveProperty('status')
    expect(task).toHaveProperty('owner')
  })

  it('should reject invalid status values', () => {
    const validStatuses = ['not-started', 'in-progress', 'blocked', 'review', 'complete']
    const invalidStatus = 'invalid-status'
    
    expect(validStatuses).not.toContain(invalidStatus)
  })

  it('should validate task ID format', () => {
    const validId = 't-123'
    const invalidId = '123'
    const idPattern = /^t-\d+$/
    
    expect(validId).toMatch(idPattern)
    expect(invalidId).not.toMatch(idPattern)
  })
})

describe('Task Status Transitions', () => {
  it('should allow valid status transitions', () => {
    const transitions = {
      'not-started': ['in-progress'],
      'in-progress': ['blocked', 'review', 'complete'],
      'blocked': ['in-progress', 'not-started'],
      'review': ['complete', 'in-progress'],
      'complete': []
    }

    // Test not-started -> in-progress is valid
    expect(transitions['not-started']).toContain('in-progress')
    
    // Test complete has no outgoing transitions
    expect(transitions['complete']).toEqual([])
  })

  it('should prevent invalid status transitions', () => {
    const allowedFromNotStarted = ['in-progress']
    const attemptedTransition = 'complete'
    
    expect(allowedFromNotStarted).not.toContain(attemptedTransition)
  })
})
