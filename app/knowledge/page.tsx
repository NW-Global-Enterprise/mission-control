'use client'

import { useState } from 'react'
import { AnimatedSection } from '@/components/dashboard/animated-section'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

interface SearchResult {
  path: string
  score?: number
  snippet?: string
  lines?: string
}

export default function KnowledgePage() {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<SearchResult[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [collection, setCollection] = useState<'workspace' | 'openclaw-docs'>('workspace')

  async function handleSearch(e: React.FormEvent) {
    e.preventDefault()
    if (!query.trim()) return

    setLoading(true)
    setError(null)
    setResults([])

    try {
      const response = await fetch(`/api/knowledge?q=${encodeURIComponent(query)}&collection=${collection}`)
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Search failed')
      }

      setResults(data.results || [])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Search failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-900 text-white p-8">
      <div className="max-w-4xl mx-auto">
        <AnimatedSection>
          <header className="mb-8">
            <h1 className="text-3xl font-bold mb-2">Knowledge Base</h1>
            <p className="text-slate-400">Search all workspace documentation, memory, and skills</p>
          </header>
        </AnimatedSection>

        {/* Search Form */}
        <AnimatedSection delay={0.1}>
          <Card className="bg-slate-800/50 border-slate-700 mb-6">
            <CardContent className="pt-6">
              <form onSubmit={handleSearch} className="space-y-4">
                <div className="flex gap-4">
                  <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search documentation, memory, skills..."
                    className="flex-1 px-4 py-2 bg-slate-900 border border-slate-700 rounded-lg focus:outline-none focus:border-blue-500 text-white"
                  />
                  <button
                    type="submit"
                    disabled={loading || !query.trim()}
                    className="px-6 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-700 disabled:text-slate-500 rounded-lg font-medium transition-colors"
                  >
                    {loading ? 'Searching...' : 'Search'}
                  </button>
                </div>

                <div className="flex gap-4">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="collection"
                      value="workspace"
                      checked={collection === 'workspace'}
                      onChange={() => setCollection('workspace')}
                      className="text-blue-600"
                    />
                    <span className="text-sm text-slate-300">Workspace</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="collection"
                      value="openclaw-docs"
                      checked={collection === 'openclaw-docs'}
                      onChange={() => setCollection('openclaw-docs')}
                      className="text-blue-600"
                    />
                    <span className="text-sm text-slate-300">OpenClaw Docs</span>
                  </label>
                </div>
              </form>
            </CardContent>
          </Card>
        </AnimatedSection>

        {/* Error */}
        {error && (
          <AnimatedSection delay={0.15}>
            <Card className="bg-red-900/20 border-red-700 mb-6">
              <CardContent className="pt-6">
                <p className="text-red-400">{error}</p>
              </CardContent>
            </Card>
          </AnimatedSection>
        )}

        {/* Results */}
        {results.length > 0 && (
          <AnimatedSection delay={0.2}>
            <div className="space-y-4">
              <p className="text-slate-400 text-sm">{results.length} results</p>
              {results.map((result, index) => (
                <Card key={index} className="bg-slate-800/50 border-slate-700 hover:border-slate-600 transition-colors">
                  <CardHeader>
                    <CardTitle className="text-lg flex items-center justify-between">
                      <span className="truncate">{result.path}</span>
                      {result.score && (
                        <span className="text-xs text-slate-400 font-normal">
                          {Math.round(result.score * 100)}% match
                        </span>
                      )}
                    </CardTitle>
                    {result.lines && (
                      <CardDescription className="text-xs">Lines: {result.lines}</CardDescription>
                    )}
                  </CardHeader>
                  {result.snippet && (
                    <CardContent>
                      <p className="text-sm text-slate-300 line-clamp-3">{result.snippet}</p>
                    </CardContent>
                  )}
                </Card>
              ))}
            </div>
          </AnimatedSection>
        )}

        {/* Empty State */}
        {!loading && !error && results.length === 0 && query && (
          <AnimatedSection delay={0.2}>
            <Card className="bg-slate-800/30 border-slate-700">
              <CardContent className="pt-6 text-center">
                <p className="text-slate-400">No results found for &ldquo;{query}&rdquo;</p>
              </CardContent>
            </Card>
          </AnimatedSection>
        )}

        {/* Tips */}
        <AnimatedSection delay={0.3}>
          <Card className="bg-slate-800/30 border-slate-700 mt-8">
            <CardHeader>
              <CardTitle className="text-sm">Search Tips</CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-slate-400 space-y-2">
              <p>• Use specific terms: &ldquo;revenue doctrine&rdquo; instead of &ldquo;money&rdquo;</p>
              <p>• Search skills by name: &ldquo;council governance&rdquo;</p>
              <p>• Find tasks by ID: &ldquo;t-164&rdquo;</p>
              <p>• Search memory: &ldquo;Tyler&apos;s mandate&rdquo;</p>
            </CardContent>
          </Card>
        </AnimatedSection>
      </div>
    </div>
  )
}
