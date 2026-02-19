import { AnimatedSection } from '@/components/dashboard/animated-section'

const councils = [
  {
    name: 'Business Advisory Council',
    icon: '💼',
    purpose: 'Revenue, pricing, client strategy',
    members: ['Revenue', 'Pricing', 'Client-Delivery'],
    triggers: ['New service offer', 'Pricing decision', 'Client conflict'],
    color: 'emerald'
  },
  {
    name: 'Security Council',
    icon: '🔒',
    purpose: 'Access control, API keys, data exposure',
    members: ['Security', 'Compliance', 'Infrastructure'],
    triggers: ['New API key', 'External deployment', 'Data handling'],
    color: 'red'
  },
  {
    name: 'Architecture Council',
    icon: '🏗️',
    purpose: 'System design, tech choices, scalability',
    members: ['Backend', 'Frontend', 'DevOps'],
    triggers: ['New feature design', 'Stack decision', 'Refactor scope'],
    color: 'blue'
  },
  {
    name: 'Operations Council',
    icon: '⚙️',
    purpose: 'Process, efficiency, automation',
    members: ['Workflow', 'Automation', 'QA'],
    triggers: ['Process change', 'New automation', 'Quality issue'],
    color: 'purple'
  }
]

const activeDebates = [
  {
    id: 'debate-001',
    topic: 'Should we increase landing page pricing?',
    council: 'Business Advisory',
    status: 'pending',
    votes: { approve: 0, reject: 0, discuss: 0 },
    createdAt: '2026-02-19T10:30:00.000Z'
  }
]

export default function CouncilPage() {
  return (
    <div className="min-h-screen bg-slate-900 text-white p-8">
      <div className="max-w-6xl mx-auto">
        <AnimatedSection>
          <header className="mb-8">
            <h1 className="text-3xl font-bold mb-2">Council Governance</h1>
            <p className="text-slate-400">Multi-perspective decision making for high-stakes choices</p>
          </header>
        </AnimatedSection>

        {/* Active Debates */}
        <AnimatedSection delay={0.1}>
          <section className="mb-8 bg-slate-800/50 rounded-xl p-6 border border-slate-700">
            <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
              <span className="text-amber-400">⚡</span>
              Active Debates
            </h2>
            {activeDebates.length === 0 ? (
              <p className="text-slate-400 text-sm">No active debates. Trigger a council when facing a major decision.</p>
            ) : (
              <div className="space-y-3">
                {activeDebates.map(debate => (
                  <div key={debate.id} className="bg-slate-700/50 rounded-lg p-4 flex justify-between items-center">
                    <div>
                      <p className="font-medium">{debate.topic}</p>
                      <p className="text-sm text-slate-400">{debate.council} • {debate.status}</p>
                    </div>
                    <div className="flex gap-2">
                      <span className="text-xs px-2 py-1 bg-emerald-500/20 text-emerald-400 rounded">
                        ✓ {debate.votes.approve}
                      </span>
                      <span className="text-xs px-2 py-1 bg-red-500/20 text-red-400 rounded">
                        ✗ {debate.votes.reject}
                      </span>
                      <span className="text-xs px-2 py-1 bg-amber-500/20 text-amber-400 rounded">
                        ? {debate.votes.discuss}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </AnimatedSection>

        {/* Council Cards */}
        <AnimatedSection delay={0.2}>
          <section className="mb-8">
            <h2 className="text-xl font-semibold mb-4">Councils</h2>
            <div className="grid md:grid-cols-2 gap-4">
              {councils.map(council => (
                <div 
                  key={council.name}
                  className={`bg-slate-800/50 rounded-xl p-6 border border-slate-700 hover:border-${council.color}-500/50 transition-colors`}
                >
                  <div className="flex items-center gap-3 mb-4">
                    <span className="text-3xl">{council.icon}</span>
                    <div>
                      <h3 className="font-semibold">{council.name}</h3>
                      <p className="text-sm text-slate-400">{council.purpose}</p>
                    </div>
                  </div>
                  
                  <div className="space-y-3">
                    <div>
                      <p className="text-xs text-slate-500 uppercase tracking-wide mb-1">Members</p>
                      <div className="flex flex-wrap gap-2">
                        {council.members.map(member => (
                          <span key={member} className="text-xs px-2 py-1 bg-slate-700 rounded">
                            {member}
                          </span>
                        ))}
                      </div>
                    </div>
                    
                    <div>
                      <p className="text-xs text-slate-500 uppercase tracking-wide mb-1">Triggers</p>
                      <div className="flex flex-wrap gap-2">
                        {council.triggers.map(trigger => (
                          <span key={trigger} className="text-xs px-2 py-1 bg-slate-700/50 rounded text-slate-300">
                            {trigger}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </AnimatedSection>

        {/* How It Works */}
        <AnimatedSection delay={0.3}>
          <section className="bg-slate-800/30 rounded-xl p-6 border border-slate-700">
            <h2 className="text-lg font-semibold mb-4">How Council Debates Work</h2>
            <div className="grid md:grid-cols-4 gap-4 text-sm">
              <div className="text-center">
                <div className="text-2xl mb-2">🎯</div>
                <p className="font-medium">1. Trigger</p>
                <p className="text-slate-400 text-xs">Major decision identified</p>
              </div>
              <div className="text-center">
                <div className="text-2xl mb-2">👥</div>
                <p className="font-medium">2. Spawn Council</p>
                <p className="text-slate-400 text-xs">Sub-agents debate as experts</p>
              </div>
              <div className="text-center">
                <div className="text-2xl mb-2">🗳️</div>
                <p className="font-medium">3. Vote</p>
                <p className="text-slate-400 text-xs">Each member votes + rationale</p>
              </div>
              <div className="text-center">
                <div className="text-2xl mb-2">✅</div>
                <p className="font-medium">4. Verdict</p>
                <p className="text-slate-400 text-xs">Decision with reasoning</p>
              </div>
            </div>
          </section>
        </AnimatedSection>
      </div>
    </div>
  )
}
