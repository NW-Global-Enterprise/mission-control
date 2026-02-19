import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

const dataPath = path.join(process.cwd(), 'data', 'testimonials.json');

export async function GET() {
  try {
    const data = JSON.parse(fs.readFileSync(dataPath, 'utf8'));
    return NextResponse.json(data);
  } catch {
    return NextResponse.json({ testimonials: [], pendingRequests: [] });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const data = JSON.parse(fs.readFileSync(dataPath, 'utf8'));
    
    const newTestimonial = {
      id: `t-${Date.now()}`,
      clientName: body.clientName,
      companyName: body.companyName || '',
      projectType: body.projectType,
      rating: parseInt(body.rating),
      quote: body.quote,
      date: new Date().toISOString(),
      approved: false,
      displayOnPortfolio: body.permission || false
    };
    
    // If this is from a pending request, mark it as completed
    if (body.requestId) {
      const reqIndex = data.pendingRequests.findIndex((r: { id: string }) => r.id === body.requestId);
      if (reqIndex >= 0) {
        data.pendingRequests[reqIndex].status = 'completed';
      }
    }
    
    data.testimonials.push(newTestimonial);
    fs.writeFileSync(dataPath, JSON.stringify(data, null, 2));
    
    return NextResponse.json({ success: true, testimonial: newTestimonial });
  } catch {
    return NextResponse.json({ error: 'Failed to save testimonial' }, { status: 500 });
  }
}
