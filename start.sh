#!/bin/bash

# PrintCycleWorks - Quick Start Script
# This script helps you get started quickly

echo "🎨 PrintCycleWorks Setup"
echo "========================"
echo ""

# Check if .env.local exists
if [ ! -f .env.local ]; then
    echo "⚠️  .env.local not found!"
    echo "Creating from template..."
    cp .env.local.example .env.local
    echo "✅ Created .env.local"
    echo ""
    echo "📝 IMPORTANT: Edit .env.local with your API keys:"
    echo "   - Supabase credentials"
    echo "   - Stripe keys"
    echo "   - Resend API key"
    echo "   - Admin password"
    echo ""
    exit 1
fi

echo "✅ .env.local found"
echo ""

# Check if node_modules exists
if [ ! -d node_modules ]; then
    echo "📦 Installing dependencies..."
    npm install
    echo "✅ Dependencies installed"
    echo ""
fi

echo "🚀 Starting development server..."
echo ""
echo "Next steps:"
echo "1. Set up Supabase (see SETUP_GUIDE.md)"
echo "2. Set up Stripe (see SETUP_GUIDE.md)"
echo "3. Set up Resend (see SETUP_GUIDE.md)"
echo "4. In a separate terminal, run:"
echo "   stripe listen --forward-to localhost:3000/api/stripe/webhook"
echo ""
echo "📖 Full setup guide: SETUP_GUIDE.md"
echo ""

npm run dev
