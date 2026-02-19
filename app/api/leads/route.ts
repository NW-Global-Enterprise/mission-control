import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

const DATA_FILE = path.join(process.cwd(), 'data', 'leads.json');

interface Lead {
  id: string;
  name: string;
  email: string;
  source: string;
  service: string;
  status: 'new' | 'contacted' | 'qualified' | 'closed' | 'lost';
  budget: string;
  notes: string;
  createdAt: string;
  updatedAt: string;
  contactedAt: string | null;
  closedAt: string | null;
  closedValue: number | null;
}

interface LeadsData {
  leads: Lead[];
  stats: {
    total: number;
    new: number;
    contacted: number;
    qualified: number;
    closed: number;
    lost: number;
    conversionRate: number;
    totalValue: number;
  };
}

function readLeads(): LeadsData {
  try {
    const data = fs.readFileSync(DATA_FILE, 'utf-8');
    return JSON.parse(data);
  } catch {
    return { leads: [], stats: { total: 0, new: 0, contacted: 0, qualified: 0, closed: 0, lost: 0, conversionRate: 0, totalValue: 0 } };
  }
}

function writeLeads(data: LeadsData) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

function calculateStats(leads: Lead[]) {
  const stats = {
    total: leads.length,
    new: leads.filter(l => l.status === 'new').length,
    contacted: leads.filter(l => l.status === 'contacted').length,
    qualified: leads.filter(l => l.status === 'qualified').length,
    closed: leads.filter(l => l.status === 'closed').length,
    lost: leads.filter(l => l.status === 'lost').length,
    conversionRate: 0,
    totalValue: 0
  };
  
  const totalClosed = stats.closed + stats.lost;
  if (totalClosed > 0) {
    stats.conversionRate = Math.round((stats.closed / totalClosed) * 100);
  }
  
  stats.totalValue = leads
    .filter(l => l.status === 'closed' && l.closedValue)
    .reduce((sum, l) => sum + (l.closedValue || 0), 0);
  
  return stats;
}

export async function GET() {
  const data = readLeads();
  return NextResponse.json(data);
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const data = readLeads();
  
  const newLead: Lead = {
    id: `l-${Date.now()}`,
    name: body.name || '',
    email: body.email || '',
    source: body.source || 'unknown',
    service: body.service || '',
    status: 'new' as const,
    budget: body.budget || '',
    notes: body.notes || '',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    contactedAt: null,
    closedAt: null,
    closedValue: null
  };
  
  data.leads.unshift(newLead);
  data.stats = calculateStats(data.leads);
  writeLeads(data);
  
  return NextResponse.json(newLead, { status: 201 });
}

export async function PUT(request: NextRequest) {
  const body = await request.json();
  const data = readLeads();
  
  const index = data.leads.findIndex((l) => l.id === body.id);
  if (index === -1) {
    return NextResponse.json({ error: 'Lead not found' }, { status: 404 });
  }
  
  const lead = data.leads[index];
  data.leads[index] = {
    ...lead,
    ...body,
    updatedAt: new Date().toISOString()
  };
  
  if (body.status === 'contacted' && !lead.contactedAt) {
    data.leads[index].contactedAt = new Date().toISOString();
  }
  if (body.status === 'closed') {
    data.leads[index].closedAt = new Date().toISOString();
  }
  
  data.stats = calculateStats(data.leads);
  writeLeads(data);
  
  return NextResponse.json(data.leads[index]);
}

export async function DELETE(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');
  
  if (!id) {
    return NextResponse.json({ error: 'ID required' }, { status: 400 });
  }
  
  const data = readLeads();
  data.leads = data.leads.filter((l) => l.id !== id);
  data.stats = calculateStats(data.leads);
  writeLeads(data);
  
  return NextResponse.json({ success: true });
}
