#!/bin/bash

# Mission Control Installer
# Automates setup of MC for new deployments

set -e

echo "🎯 Mission Control Installer"
echo "================================"
echo ""

# Check prerequisites
echo "Checking prerequisites..."

if ! command -v node &> /dev/null; then
    echo "❌ Node.js not found. Install from https://nodejs.org"
    exit 1
fi

if ! command -v npm &> /dev/null; then
    echo "❌ npm not found. Install Node.js from https://nodejs.org"
    exit 1
fi

echo "✅ Node.js $(node --version)"
echo "✅ npm $(npm --version)"
echo ""

# Get installation path
read -p "Install directory (default: ./mission-control): " INSTALL_DIR
INSTALL_DIR=${INSTALL_DIR:-./mission-control}

# Check if directory exists
if [ -d "$INSTALL_DIR" ]; then
    read -p "⚠️  Directory exists. Overwrite? (y/N): " OVERWRITE
    if [[ ! $OVERWRITE =~ ^[Yy]$ ]]; then
        echo "Installation cancelled."
        exit 0
    fi
    rm -rf "$INSTALL_DIR"
fi

# Clone repo
echo "📦 Cloning Mission Control..."
git clone https://github.com/NW-Global-Enterprise/mission-control.git "$INSTALL_DIR"
cd "$INSTALL_DIR"

# Install dependencies
echo "📚 Installing dependencies..."
npm install

# Setup mode selection
echo ""
echo "Choose setup mode:"
echo "1) File-based (local JSON, no external services)"
echo "2) Convex (real-time sync, cloud-hosted)"
read -p "Select mode (1 or 2): " MODE

if [ "$MODE" = "2" ]; then
    echo "🔄 Setting up Convex..."
    npx convex dev
fi

# Initialize data directory
echo "📁 Initializing data directory..."
mkdir -p data

# Create sample data files
cat > data/direction.json << 'EOF'
{
  "priorities": [
    "Build first demo",
    "Deploy Mission Control",
    "Configure first agent"
  ],
  "revenue": [],
  "wins": [],
  "risks": [],
  "decisions": []
}
EOF

cat > data/agent-status.json << 'EOF'
{
  "agents": [
    {
      "name": "YourAgent",
      "role": "Operator",
      "status": "idle",
      "currentTask": null,
      "lastActive": null
    }
  ]
}
EOF

cat > data/tasks.json << 'EOF'
{
  "tasks": [
    {
      "taskId": "t-1",
      "title": "Welcome to Mission Control",
      "description": "This is your first task. Edit or delete it!",
      "status": "not-started",
      "priority": "medium",
      "owner": "YourAgent",
      "project": "onboarding",
      "tags": ["getting-started"],
      "createdAt": "2026-02-19T00:00:00Z",
      "createdBy": "installer",
      "activity": [],
      "notes": []
    }
  ]
}
EOF

cat > data/projects.json << 'EOF'
{
  "projects": [
    {
      "id": "onboarding",
      "name": "Getting Started",
      "description": "Learn how to use Mission Control",
      "status": "active",
      "completionCriteria": "MC configured and first agent operational",
      "tasks": ["t-1"]
    }
  ]
}
EOF

# Empty files for other data
echo '{"events":[]}' > data/calendar.json
echo '{"content":[]}' > data/content.json
echo '{"leads":[]}' > data/leads.json
echo '{"revenue":{"projects":[],"invoices":[]}}' > data/revenue.json
echo '{"approvals":[]}' > data/approvals.json
echo '{"contacts":[]}' > data/contacts.json
echo '{"sessions":[]}' > data/sessions.json

echo "✅ Sample data created"
echo ""

# Port configuration
read -p "Dev server port (default: 3000): " PORT
PORT=${PORT:-3000}

# Create .env.local
cat > .env.local << EOF
# Mission Control Configuration
PORT=$PORT
EOF

if [ "$MODE" = "2" ]; then
    echo "CONVEX_DEPLOYMENT=$(grep CONVEX_DEPLOYMENT .env | cut -d '=' -f2)" >> .env.local
    echo "NEXT_PUBLIC_CONVEX_URL=$(grep NEXT_PUBLIC_CONVEX_URL .env | cut -d '=' -f2)" >> .env.local
fi

echo "✅ Configuration saved to .env.local"
echo ""

# Build
echo "🔨 Building application..."
npm run build

echo ""
echo "✨ Installation complete!"
echo ""
echo "Next steps:"
echo "  cd $INSTALL_DIR"
echo "  npm run dev"
echo ""
echo "Then visit http://localhost:$PORT"
echo ""
echo "Customize your setup:"
echo "  - Edit data/direction.json for priorities"
echo "  - Edit data/agent-status.json for your agents"
echo "  - See README.md for API integration"
echo ""
echo "Happy shipping! 🚀"
