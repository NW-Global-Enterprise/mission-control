import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Leads - Mission Control',
};

async function getLeads() {
  const baseUrl = process.env.VERCEL_URL 
    ? `https://${process.env.VERCEL_URL}` 
    : 'http://localhost:3333';
  const res = await fetch(`${baseUrl}/api/leads`, { cache: 'no-store' });
  return res.json();
}

const statusColors: Record<string, string> = {
  new: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
  contacted: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
  qualified: 'bg-purple-500/20 text-purple-400 border-purple-500/30',
  closed: 'bg-green-500/20 text-green-400 border-green-500/30',
  lost: 'bg-red-500/20 text-red-400 border-red-500/30',
};

const sourceLabels: Record<string, string> = {
  'reddit-slavelabour': 'r/slavelabour',
  'reddit-forhire': 'r/forhire',
  'cold-email': 'Cold Email',
  'referral': 'Referral',
  'website': 'Website',
  'unknown': 'Unknown',
};

export default async function LeadsPage() {
  const data = await getLeads();
  const { leads, stats } = data;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white">Lead Tracker</h1>
          <p className="text-gray-400 mt-1">Track inquiries from outreach channels</p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-3">
        <div className="bg-gray-800/50 rounded-lg p-3 border border-gray-700">
          <p className="text-gray-400 text-xs uppercase">Total</p>
          <p className="text-2xl font-bold text-white">{stats.total}</p>
        </div>
        <div className="bg-blue-500/10 rounded-lg p-3 border border-blue-500/30">
          <p className="text-blue-400 text-xs uppercase">New</p>
          <p className="text-2xl font-bold text-blue-400">{stats.new}</p>
        </div>
        <div className="bg-yellow-500/10 rounded-lg p-3 border border-yellow-500/30">
          <p className="text-yellow-400 text-xs uppercase">Contacted</p>
          <p className="text-2xl font-bold text-yellow-400">{stats.contacted}</p>
        </div>
        <div className="bg-purple-500/10 rounded-lg p-3 border border-purple-500/30">
          <p className="text-purple-400 text-xs uppercase">Qualified</p>
          <p className="text-2xl font-bold text-purple-400">{stats.qualified}</p>
        </div>
        <div className="bg-green-500/10 rounded-lg p-3 border border-green-500/30">
          <p className="text-green-400 text-xs uppercase">Closed</p>
          <p className="text-2xl font-bold text-green-400">{stats.closed}</p>
        </div>
        <div className="bg-red-500/10 rounded-lg p-3 border border-red-500/30">
          <p className="text-red-400 text-xs uppercase">Lost</p>
          <p className="text-2xl font-bold text-red-400">{stats.lost}</p>
        </div>
        <div className="bg-emerald-500/10 rounded-lg p-3 border border-emerald-500/30">
          <p className="text-emerald-400 text-xs uppercase">Conv. Rate</p>
          <p className="text-2xl font-bold text-emerald-400">{stats.conversionRate}%</p>
        </div>
        <div className="bg-gray-800/50 rounded-lg p-3 border border-gray-700">
          <p className="text-gray-400 text-xs uppercase">Revenue</p>
          <p className="text-2xl font-bold text-white">${stats.totalValue.toLocaleString()}</p>
        </div>
      </div>

      {/* Leads Table */}
      <div className="bg-gray-800/30 rounded-xl border border-gray-700 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-700 bg-gray-800/50">
                <th className="text-left py-3 px-4 text-gray-400 text-sm font-medium">Name</th>
                <th className="text-left py-3 px-4 text-gray-400 text-sm font-medium">Source</th>
                <th className="text-left py-3 px-4 text-gray-400 text-sm font-medium">Service</th>
                <th className="text-left py-3 px-4 text-gray-400 text-sm font-medium">Budget</th>
                <th className="text-left py-3 px-4 text-gray-400 text-sm font-medium">Status</th>
                <th className="text-left py-3 px-4 text-gray-400 text-sm font-medium">Created</th>
                <th className="text-left py-3 px-4 text-gray-400 text-sm font-medium">Notes</th>
              </tr>
            </thead>
            <tbody>
              {leads.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-gray-500">
                    No leads yet. Outreach posts will generate leads here.
                  </td>
                </tr>
              ) : (
                leads.map((lead: {
                  id: string;
                  name: string;
                  email: string;
                  source: string;
                  service: string;
                  status: string;
                  budget: string;
                  notes: string;
                  createdAt: string;
                }) => (
                  <tr key={lead.id} className="border-b border-gray-700/50 hover:bg-gray-800/30 transition-colors">
                    <td className="py-3 px-4">
                      <div className="text-white font-medium">{lead.name || '—'}</div>
                      <div className="text-gray-500 text-sm">{lead.email || '—'}</div>
                    </td>
                    <td className="py-3 px-4">
                      <span className="text-gray-300">{sourceLabels[lead.source] || lead.source}</span>
                    </td>
                    <td className="py-3 px-4">
                      <span className="text-gray-300">{lead.service || '—'}</span>
                    </td>
                    <td className="py-3 px-4">
                      <span className="text-gray-300">{lead.budget || '—'}</span>
                    </td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-1 rounded text-xs font-medium border ${statusColors[lead.status] || 'bg-gray-500/20 text-gray-400'}`}>
                        {lead.status.charAt(0).toUpperCase() + lead.status.slice(1)}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-gray-400 text-sm">
                      {new Date(lead.createdAt).toLocaleDateString()}
                    </td>
                    <td className="py-3 px-4 text-gray-400 text-sm max-w-xs truncate">
                      {lead.notes || '—'}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="flex gap-3">
        <a 
          href="/content" 
          className="px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition-colors text-sm"
        >
          View Outreach Pipeline
        </a>
        <a 
          href="/revenue" 
          className="px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition-colors text-sm"
        >
          Revenue Dashboard
        </a>
      </div>
    </div>
  );
}
