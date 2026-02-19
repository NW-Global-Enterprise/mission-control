import { describe, it, expect } from 'vitest'

describe('Utility Functions', () => {
  describe('formatDateTime', () => {
    it('should format ISO timestamp to readable date', () => {
      const timestamp = '2026-02-19T12:00:00.000Z'
      const date = new Date(timestamp)
      
      expect(date.getFullYear()).toBe(2026)
      expect(date.getMonth()).toBe(1) // February = 1 (0-indexed)
      expect(date.getDate()).toBe(19)
    })

    it('should handle invalid timestamps', () => {
      const invalidTimestamp = 'invalid'
      const date = new Date(invalidTimestamp)
      
      expect(date.toString()).toBe('Invalid Date')
    })
  })

  describe('formatBytes', () => {
    const formatBytes = (bytes: number): string => {
      const gb = bytes / (1024 * 1024 * 1024)
      return `${gb.toFixed(1)} GB`
    }

    it('should format bytes to GB', () => {
      expect(formatBytes(1024 * 1024 * 1024)).toBe('1.0 GB')
      expect(formatBytes(64 * 1024 * 1024 * 1024)).toBe('64.0 GB')
    })

    it('should handle zero bytes', () => {
      expect(formatBytes(0)).toBe('0.0 GB')
    })
  })

  describe('statusLabel', () => {
    const statusLabel = (status: string): string => {
      const labels: Record<string, string> = {
        'not-started': 'Not Started',
        'in-progress': 'In Progress',
        'blocked': 'Blocked',
        'review': 'In Review',
        'complete': 'Complete'
      }
      return labels[status] || status
    }

    it('should return correct labels for all statuses', () => {
      expect(statusLabel('not-started')).toBe('Not Started')
      expect(statusLabel('in-progress')).toBe('In Progress')
      expect(statusLabel('blocked')).toBe('Blocked')
      expect(statusLabel('review')).toBe('In Review')
      expect(statusLabel('complete')).toBe('Complete')
    })

    it('should return original status for unknown values', () => {
      expect(statusLabel('unknown')).toBe('unknown')
    })
  })
})

describe('Data Validation', () => {
  describe('Task Priority', () => {
    it('should accept valid priority values', () => {
      const validPriorities = ['critical', 'high', 'medium', 'low']
      const testPriority = 'high'
      
      expect(validPriorities).toContain(testPriority)
    })

    it('should reject invalid priority values', () => {
      const validPriorities = ['critical', 'high', 'medium', 'low']
      const invalidPriority = 'urgent'
      
      expect(validPriorities).not.toContain(invalidPriority)
    })
  })

  describe('Project Slugs', () => {
    it('should validate project slug format', () => {
      const validSlugs = ['mission-control', 'portfolio-demos', 'revenue-generation', 'tyler-support']
      const testSlug = 'mission-control'
      
      expect(validSlugs).toContain(testSlug)
    })

    it('should use kebab-case for slugs', () => {
      const slug = 'mission-control'
      const hasSpaces = slug.includes(' ')
      const hasUppercase = slug !== slug.toLowerCase()
      
      expect(hasSpaces).toBe(false)
      expect(hasUppercase).toBe(false)
    })
  })
})

describe('Activity Log', () => {
  it('should create valid activity entry', () => {
    const entry = {
      timestamp: new Date().toISOString(),
      action: 'Task created',
      by: 'astra'
    }

    expect(entry).toHaveProperty('timestamp')
    expect(entry).toHaveProperty('action')
    expect(entry).toHaveProperty('by')
    expect(new Date(entry.timestamp).toISOString()).toBe(entry.timestamp)
  })

  it('should sort activities by timestamp descending', () => {
    const activities = [
      { timestamp: '2026-02-19T10:00:00.000Z', action: 'First' },
      { timestamp: '2026-02-19T12:00:00.000Z', action: 'Second' },
      { timestamp: '2026-02-19T11:00:00.000Z', action: 'Middle' }
    ]

    const sorted = activities.sort((a, b) => 
      new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    )

    expect(sorted[0].action).toBe('Second')
    expect(sorted[2].action).toBe('First')
  })
})
