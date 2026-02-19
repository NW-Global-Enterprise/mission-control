// Privacy mode utilities for demo presentations
// Hides sensitive data when Tyler demos MC to prospects

export function isDemoMode(): boolean {
  if (typeof window === 'undefined') return false;
  const params = new URLSearchParams(window.location.search);
  return params.get('demo') === 'true' || localStorage.getItem('mc-demo-mode') === 'true';
}

// Server-side demo mode check from request
export function isDemoModeServer(request: Request): boolean {
  const url = new URL(request.url);
  return url.searchParams.get('demo') === 'true';
}

export function setDemoMode(enabled: boolean) {
  if (typeof window === 'undefined') return;
  localStorage.setItem('mc-demo-mode', enabled ? 'true' : 'false');
}

// Sanitize task for demo mode
export function sanitizeTask(task: Record<string, unknown>) {
  if (!isDemoMode()) return task;
  
  const description = String(task.description || '');
  const activity = Array.isArray(task.activity) ? task.activity : [];
  
  return {
    ...task,
    description: description.length > 100 
      ? description.substring(0, 100) + '...' 
      : description,
    notes: [],
    outputLocation: task.outputLocation ? '[Hidden for demo]' : undefined,
    completionEvidence: '[Hidden for demo]',
    activity: activity.map((a: Record<string, unknown>) => ({
      ...a,
      action: String(a.action || '').length > 80 
        ? String(a.action).substring(0, 80) + '...' 
        : a.action
    }))
  };
}

// Sanitize memory file for demo mode
export function sanitizeMemoryContent(content: string): string {
  if (!isDemoMode()) return content;
  
  // Return placeholder for demo
  return `# Memory (Demo Mode)

This is a demonstration view. Actual memory contents are hidden.

## Example Structure
- Daily logs track work completed
- Research findings documented
- Decisions and lessons recorded
- Context for future sessions

**Note:** Actual memory contains sensitive project details and is not shown in demo mode.
`;
}

// Sanitize CRM data for demo mode
export function sanitizeCRMData(_data: unknown) {
  if (!isDemoMode()) return _data;
  
  return {
    contacts: [
      {
        id: 'demo-1',
        name: 'Jane Smith',
        email: 'jane@example.com',
        company: 'Tech Startup Inc',
        status: 'lead',
        source: 'reddit',
        notes: 'Interested in landing page services',
        createdAt: new Date().toISOString()
      },
      {
        id: 'demo-2',
        name: 'John Doe',
        email: 'john@company.com',
        company: 'Enterprise Corp',
        status: 'client',
        source: 'referral',
        notes: 'Active client - Discord bot project',
        createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString()
      }
    ],
    stats: {
      totalContacts: 12,
      leads: 5,
      clients: 3,
      totalRevenue: 2400
    }
  };
}

// Sanitize direction data for demo mode
export function sanitizeDirection(_data: unknown) {
  if (!isDemoMode()) return _data;
  
  return {
    priorities: [
      'Revenue generation through client work',
      'Portfolio expansion and quality',
      'Operational excellence'
    ],
    objectives: [
      {
        title: 'Revenue Target',
        status: 'in-progress',
        progress: 35
      },
      {
        title: 'Client Acquisition',
        status: 'active',
        progress: 60
      }
    ],
    wins: [
      'Portfolio deployed with 4 live demos',
      'Client delivery pipeline automated'
    ],
    risks: [
      'Limited market visibility',
      'Competitive pricing pressure'
    ],
    decisions: []
  };
}
