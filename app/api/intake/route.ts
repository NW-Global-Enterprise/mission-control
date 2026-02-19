import { NextRequest, NextResponse } from 'next/server'
import fs from 'fs'
import path from 'path'

interface IntakeSubmission {
  name: string
  email: string
  projectType: string
  budget: string
  timeline: string
  description: string
}

export async function POST(request: NextRequest) {
  try {
    const data: IntakeSubmission = await request.json()
    
    // Validate required fields
    if (!data.name || !data.email || !data.projectType) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    // 1. Create task in MC
    const taskId = `t-${Date.now()}`
    const task = {
      id: taskId,
      title: `Client inquiry: ${data.name} - ${data.projectType}`,
      description: `**From:** ${data.name} (${data.email})\n**Project Type:** ${data.projectType}\n**Budget:** ${data.budget || 'Not specified'}\n**Timeline:** ${data.timeline || 'Not specified'}\n\n**Description:**\n${data.description || 'No description provided'}`,
      project: 'revenue-generation',
      owner: 'tyler', // Client inquiries need Tyler's attention
      status: 'not-started',
      priority: 'high',
      tags: ['client', 'inquiry', 'lead'],
      notes: [],
      outputLocation: 'Pending client response',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      createdBy: 'intake-automation',
      activity: [{
        timestamp: new Date().toISOString(),
        action: 'Task created from client intake form submission',
        by: 'intake-automation'
      }]
    }

    // Read existing tasks
    const tasksPath = path.join(process.cwd(), 'data', 'tasks.json')
    const tasksData = JSON.parse(fs.readFileSync(tasksPath, 'utf8'))
    tasksData.tasks.push(task)
    
    // Write back
    fs.writeFileSync(tasksPath, JSON.stringify(tasksData, null, 2))

    // 2. Add to CRM
    const crmPath = path.join(process.cwd(), 'data', 'crm.json')
    let crmData = { contacts: [], leads: [], clients: [], revenue: 0 }
    
    try {
      crmData = JSON.parse(fs.readFileSync(crmPath, 'utf8'))
    } catch {
      // CRM file doesn't exist yet, use defaults
    }

    // Check if contact already exists
    const existingContact = crmData.contacts.find((c: { email: string }) => c.email === data.email)
    
    if (!existingContact) {
      crmData.contacts.push({
        id: `contact-${Date.now()}`,
        name: data.name,
        email: data.email,
        source: 'intake-form',
        createdAt: new Date().toISOString()
      })

      crmData.leads.push({
        id: `lead-${Date.now()}`,
        contactId: `contact-${Date.now()}`,
        projectType: data.projectType,
        budget: data.budget,
        timeline: data.timeline,
        status: 'new',
        taskId: taskId,
        createdAt: new Date().toISOString()
      })

      fs.writeFileSync(crmPath, JSON.stringify(crmData, null, 2))
    }

    // 3. Send confirmation email
    // NOTE: Requires email service credentials in environment variables
    // For now, we'll just log it
    console.log(`[INTAKE] New inquiry from ${data.name} (${data.email})`)
    console.log(`[INTAKE] Task created: ${taskId}`)
    console.log(`[INTAKE] Would send confirmation email to: ${data.email}`)
    
    // TODO: Implement email sending when credentials are available
    // await sendConfirmationEmail(data.email, data.name, taskId)

    return NextResponse.json({
      success: true,
      taskId: taskId,
      message: 'Inquiry received. We\'ll be in touch within 24 hours.'
    })

  } catch (error) {
    console.error('Intake submission error:', error)
    return NextResponse.json(
      { error: 'Failed to process submission' },
      { status: 500 }
    )
  }
}

// Email function placeholder - requires credentials
/*
async function sendConfirmationEmail(to: string, name: string, taskId: string) {
  // Would use nodemailer, sendgrid, or similar
  // Requires EMAIL_SERVICE_API_KEY or SMTP credentials
  
  const subject = 'We received your inquiry - NW Global Enterprise'
  const body = `
    Hi ${name},
    
    Thanks for reaching out! We've received your project inquiry and will get back to you within 24 hours.
    
    Reference ID: ${taskId}
    
    Best,
    NW Global Enterprise
    https://clawdnw.github.io/
  `
  
  // Implementation depends on email service chosen
}
*/
