import { NextResponse } from 'next/server'
import fs from 'fs'
import path from 'path'

interface TaskActivity {
  timestamp: string
  action: string
  by: string
}

interface Task {
  id: string
  status: string
  createdAt: string
  updatedAt: string
  activity: TaskActivity[]
}

export async function GET() {
  try {
    const tasksPath = path.join(process.cwd(), 'data', 'tasks.json')
    const tasksData = JSON.parse(fs.readFileSync(tasksPath, 'utf8'))
    const tasks: Task[] = tasksData.tasks || []
    
    interface StatusTime {
      notStartedToInProgress: number[]
      inProgressToReview: number[]
      reviewToComplete: number[]
      totalCompleted: number
    }
    
    const times: StatusTime = {
      notStartedToInProgress: [],
      inProgressToReview: [],
      reviewToComplete: [],
      totalCompleted: 0
    }
    
    // Calculate time spent in each status
    tasks.forEach((task: Task) => {
      if (!task.activity || task.activity.length < 2) return
      
      const getStatusChange = (fromStatus: string, toStatus: string): number | null => {
        for (let i = 0; i < task.activity.length - 1; i++) {
          const current = task.activity[i].action.toLowerCase()
          const next = task.activity[i + 1].action.toLowerCase()
          
          if (current.includes(fromStatus) && next.includes(toStatus)) {
            const t1 = new Date(task.activity[i].timestamp).getTime()
            const t2 = new Date(task.activity[i + 1].timestamp).getTime()
            return (t2 - t1) / (1000 * 60 * 60) // hours
          }
        }
        return null
      }
      
      const nip = getStatusChange('not-started', 'in-progress') || getStatusChange('not started', 'in-progress')
      const ipr = getStatusChange('in-progress', 'review')
      const rc = getStatusChange('review', 'complete')
      
      if (nip !== null && nip > 0) times.notStartedToInProgress.push(nip)
      if (ipr !== null && ipr > 0) times.inProgressToReview.push(ipr)
      if (rc !== null && rc > 0) {
        times.reviewToComplete.push(rc)
        times.totalCompleted++
      }
    })
    
    const avg = (arr: number[]) => arr.length > 0 ? arr.reduce((a, b) => a + b, 0) / arr.length : 0
    
    return NextResponse.json({
      avgTimeToStart: Math.round(avg(times.notStartedToInProgress) * 10) / 10,
      avgTimeToReview: Math.round(avg(times.inProgressToReview) * 10) / 10,
      avgTimeToComplete: Math.round(avg(times.reviewToComplete) * 10) / 10,
      totalCompleted: times.totalCompleted,
      velocity: times.totalCompleted > 0 ? {
        tasksCompletedToday: times.totalCompleted,
        avgHoursPerTask: Math.round((avg([...times.notStartedToInProgress, ...times.inProgressToReview, ...times.reviewToComplete])) * 10) / 10
      } : null,
      samples: {
        startToProgress: times.notStartedToInProgress.length,
        progressToReview: times.inProgressToReview.length,
        reviewToComplete: times.reviewToComplete.length
      }
    })
  } catch (error) {
    console.error('Task metrics error:', error)
    return NextResponse.json({
      avgTimeToStart: 0,
      avgTimeToReview: 0,
      avgTimeToComplete: 0,
      totalCompleted: 0,
      velocity: null,
      samples: { startToProgress: 0, progressToReview: 0, reviewToComplete: 0 }
    })
  }
}
