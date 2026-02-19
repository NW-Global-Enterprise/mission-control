import { describe, it, expect } from 'vitest'
import {
  cooldown,
  backoff,
  jitter,
  quotaAware,
  priorityRouting,
  adaptiveTiming,
  shouldRunJob,
  JobContext,
  SystemLoad
} from '@/lib/scheduler'

describe('Scheduler Primitives', () => {
  describe('cooldown', () => {
    it('should allow jobs that have never run', () => {
      const ctx: JobContext = { id: 'test', name: 'Test', priority: 'medium' }
      const result = cooldown(ctx, 60000)
      
      expect(result.shouldRun).toBe(true)
      expect(result.reason).toBe('Never run before')
    })

    it('should block jobs within cooldown period', () => {
      const ctx: JobContext = {
        id: 'test',
        name: 'Test',
        priority: 'medium',
        lastRun: Date.now() - 30000 // 30s ago
      }
      const result = cooldown(ctx, 60000) // 60s cooldown
      
      expect(result.shouldRun).toBe(false)
      expect(result.delayMs).toBeGreaterThan(25000)
      expect(result.delayMs).toBeLessThan(35000)
    })

    it('should allow jobs past cooldown period', () => {
      const ctx: JobContext = {
        id: 'test',
        name: 'Test',
        priority: 'medium',
        lastRun: Date.now() - 120000 // 2min ago
      }
      const result = cooldown(ctx, 60000) // 60s cooldown
      
      expect(result.shouldRun).toBe(true)
    })
  })

  describe('backoff', () => {
    it('should allow jobs with no previous failure', () => {
      const ctx: JobContext = {
        id: 'test',
        name: 'Test',
        priority: 'medium',
        lastResult: 'success'
      }
      const result = backoff(ctx)
      
      expect(result.shouldRun).toBe(true)
    })

    it('should apply exponential backoff after failures', () => {
      const ctx: JobContext = {
        id: 'test',
        name: 'Test',
        priority: 'medium',
        lastRun: Date.now() - 30000,
        lastResult: 'failure',
        failureCount: 2
      }
      const result = backoff(ctx, 60000, 3600000, 2)
      
      expect(result.shouldRun).toBe(false)
      expect(result.delayMs).toBeGreaterThan(0)
    })

    it('should respect max delay', () => {
      const ctx: JobContext = {
        id: 'test',
        name: 'Test',
        priority: 'medium',
        lastRun: Date.now() - 1000,
        lastResult: 'failure',
        failureCount: 10
      }
      const result = backoff(ctx, 60000, 300000, 2)
      
      expect(result.delayMs).toBeLessThanOrEqual(300000)
    })
  })

  describe('jitter', () => {
    it('should add random delay', () => {
      const result = jitter(true, 10000)
      
      expect(result.shouldRun).toBe(true)
      expect(result.delayMs).toBeGreaterThanOrEqual(0)
      expect(result.delayMs).toBeLessThan(10000)
    })

    it('should return false if base condition is false', () => {
      const result = jitter(false, 10000)
      
      expect(result.shouldRun).toBe(false)
    })
  })

  describe('quotaAware', () => {
    it('should allow jobs within quota', () => {
      const ctx: JobContext = {
        id: 'test',
        name: 'Test',
        priority: 'medium',
        quotaUsed: 500000,
        quotaLimit: 1000000
      }
      const result = quotaAware(ctx, 100000, 20)
      
      expect(result.shouldRun).toBe(true)
    })

    it('should block jobs that would exceed reserve', () => {
      const ctx: JobContext = {
        id: 'test',
        name: 'Test',
        priority: 'medium',
        quotaUsed: 850000,
        quotaLimit: 1000000
      }
      const result = quotaAware(ctx, 50000, 20) // 200k reserve
      
      expect(result.shouldRun).toBe(false)
      expect(result.reason).toContain('Quota')
    })
  })

  describe('priorityRouting', () => {
    it('should sort jobs by priority', () => {
      const jobs: JobContext[] = [
        { id: '1', name: 'Low', priority: 'low' },
        { id: '2', name: 'Critical', priority: 'critical' },
        { id: '3', name: 'Medium', priority: 'medium' },
        { id: '4', name: 'High', priority: 'high' }
      ]
      
      const result = priorityRouting(jobs, 4)
      
      expect(result[0].priority).toBe('critical')
      expect(result[1].priority).toBe('high')
      expect(result[2].priority).toBe('medium')
      expect(result[3].priority).toBe('low')
    })

    it('should limit concurrent jobs', () => {
      const jobs: JobContext[] = [
        { id: '1', name: 'Job 1', priority: 'high' },
        { id: '2', name: 'Job 2', priority: 'medium' },
        { id: '3', name: 'Job 3', priority: 'low' },
        { id: '4', name: 'Job 4', priority: 'critical' }
      ]
      
      const result = priorityRouting(jobs, 2)
      
      expect(result).toHaveLength(2)
      expect(result[0].priority).toBe('critical')
      expect(result[1].priority).toBe('high')
    })
  })

  describe('adaptiveTiming', () => {
    it('should allow jobs under low load', () => {
      const load: SystemLoad = { cpu: 30, memory: 40, activeJobs: 1 }
      const result = adaptiveTiming(load, 80)
      
      expect(result.shouldRun).toBe(true)
    })

    it('should block jobs under high load', () => {
      const load: SystemLoad = { cpu: 90, memory: 85, activeJobs: 2 }
      const result = adaptiveTiming(load, 80)
      
      expect(result.shouldRun).toBe(false)
      expect(result.reason).toContain('Load')
    })

    it('should block jobs when too many are running', () => {
      const load: SystemLoad = { cpu: 50, memory: 50, activeJobs: 6 }
      const result = adaptiveTiming(load, 80)
      
      expect(result.shouldRun).toBe(false)
      expect(result.reason).toContain('jobs already running')
    })
  })

  describe('shouldRunJob (combined)', () => {
    it('should run job when all checks pass', () => {
      const ctx: JobContext = {
        id: 'test',
        name: 'Test',
        priority: 'medium',
        quotaUsed: 100000,
        quotaLimit: 1000000
      }
      
      const result = shouldRunJob(ctx, {
        estimatedQuotaCost: 5000,
        systemLoad: { cpu: 30, memory: 40, activeJobs: 1 }
      })
      
      expect(result.shouldRun).toBe(true)
    })

    it('should block job when quota exceeded', () => {
      const ctx: JobContext = {
        id: 'test',
        name: 'Test',
        priority: 'medium',
        quotaUsed: 950000,
        quotaLimit: 1000000
      }
      
      const result = shouldRunJob(ctx, {
        estimatedQuotaCost: 100000
      })
      
      expect(result.shouldRun).toBe(false)
      expect(result.reason).toContain('Quota')
    })
  })
})
