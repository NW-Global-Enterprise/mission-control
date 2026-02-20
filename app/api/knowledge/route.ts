import { NextRequest, NextResponse } from 'next/server'
import { exec } from 'child_process'
import { promisify } from 'util'

const execAsync = promisify(exec)

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams
  const query = searchParams.get('q')
  const collection = searchParams.get('collection') || 'workspace'
  
  if (!query) {
    return NextResponse.json({ error: 'Query required' }, { status: 400 })
  }

  try {
    // Call QMD CLI to search
    const { stdout, stderr } = await execAsync(
      `/Users/tylernw/.bun/bin/qmd search "${query.replace(/"/g, '\\"')}" --collection ${collection} --json`,
      {
        cwd: '/Users/tylernw/.openclaw/workspace',
        timeout: 10000
      }
    )

    if (stderr && !stdout) {
      return NextResponse.json({ error: stderr }, { status: 500 })
    }

    // Parse results
    const results = stdout ? JSON.parse(stdout) : []
    
    return NextResponse.json({ 
      query,
      collection,
      results,
      count: results.length 
    })
  } catch (error) {
    console.error('QMD search error:', error)
    return NextResponse.json({ 
      error: 'Search failed',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 })
  }
}
