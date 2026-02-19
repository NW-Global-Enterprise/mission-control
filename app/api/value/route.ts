import { NextResponse } from 'next/server'
import fs from 'fs'
import path from 'path'
import type { Task } from '@/lib/types'

interface TasksData {
  tasks: Task[];
}

export async function GET() {
  try {
    const tasksPath = path.join(process.cwd(), 'data', 'tasks.json')
    const tasksData = JSON.parse(fs.readFileSync(tasksPath, 'utf8')) as TasksData
    
    const tasks = tasksData.tasks || []
    const totalTasks = tasks.length
    
    // Count tasks with outcomes
    const withOutcomes = tasks.filter((t) => t.outcome).length
    
    // Calculate value vs busywork
    const valueGenerated = tasks.filter((t) => t.outcome === 'value').length
    const busywork = tasks.filter((t) => t.outcome === 'busywork').length
    
    return NextResponse.json({
      totalTasks,
      withOutcomes,
      valueGenerated,
      busywork,
      valueRatio: withOutcomes > 0 ? Math.round((valueGenerated / withOutcomes) * 100) : 0,
      busyworkRatio: withOutcomes > 0 ? Math.round((busywork / withOutcomes) * 100) : 0
    })
  } catch (error) {
    console.error('Value metrics error:', error)
    return NextResponse.json({
      totalTasks: 0,
      withOutcomes: 0,
      valueGenerated: 0,
      busywork: 0,
      valueRatio: 0,
      busyworkRatio: 0
    })
  }
}
