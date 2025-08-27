#!/bin/bash

# =====================================================
# NEXUS AVIATION COMPLIANCE PLATFORM
# Database Setup Script
# =====================================================

echo "🚀 Setting up Nexus Aviation Compliance Platform Database..."

# Check if Supabase CLI is installed
if ! command -v supabase &> /dev/null; then
    echo "❌ Supabase CLI is not installed. Please install it first:"
    echo "   npm install -g supabase"
    echo "   or visit: https://supabase.com/docs/guides/cli"
    exit 1
fi

# Check if we're in the right directory
if [ ! -f "supabase/config.toml" ]; then
    echo "❌ Please run this script from the project root directory"
    exit 1
fi

echo "✅ Supabase CLI found"
echo "✅ Project configuration found"

# Start Supabase locally
echo "🔄 Starting Supabase locally..."
supabase start

if [ $? -ne 0 ]; then
    echo "❌ Failed to start Supabase. Please check the logs:"
    echo "   supabase logs"
    exit 1
fi

echo "✅ Supabase started successfully"

# Get connection details
echo "📊 Getting connection details..."
supabase status

# Apply the initial schema
echo "🔄 Applying database schema..."
supabase db reset

if [ $? -ne 0 ]; then
    echo "❌ Failed to apply schema. Please check the logs:"
    echo "   supabase logs"
    exit 1
fi

echo "✅ Database schema applied successfully"

# Seed with sample data
echo "🔄 Seeding database with sample data..."
supabase db push --include-all

if [ $? -ne 0 ]; then
    echo "❌ Failed to seed database. Please check the logs:"
    echo "   supabase logs"
    exit 1
fi

echo "✅ Sample data seeded successfully"

# Verify the setup
echo "🔍 Verifying database setup..."
echo "Running verification queries..."

# Connect to database and run verification
supabase db connect --command "
SELECT 'Database Setup Complete!' as status;
SELECT 'Tables created:' as info;
SELECT table_name, table_type 
FROM information_schema.tables 
WHERE table_schema = 'public' 
ORDER BY table_name;
SELECT 'Sample data counts:' as info;
SELECT 'Organizations' as table_name, COUNT(*) as record_count FROM organizations
UNION ALL
SELECT 'Users', COUNT(*) FROM users
UNION ALL
SELECT 'Aircraft', COUNT(*) FROM aircraft
UNION ALL
SELECT 'Work Orders', COUNT(*) FROM work_orders
UNION ALL
SELECT 'Parts', COUNT(*) FROM parts;
"

echo ""
echo "🎉 Database setup completed successfully!"
echo ""
echo "📋 Next steps:"
echo "   1. Update your .env.local file with the connection details above"
echo "   2. Start your Next.js application: npm run dev"
echo "   3. Access the Supabase dashboard: http://localhost:54323"
echo "   4. Check the DATABASE_SETUP.md file for detailed information"
echo ""
echo "🔗 Useful commands:"
echo "   - View logs: supabase logs"
echo "   - Stop Supabase: supabase stop"
echo "   - Reset database: supabase db reset"
echo "   - Connect to database: supabase db connect"
echo ""
echo "📚 Documentation:"
echo "   - Database Setup Guide: DATABASE_SETUP.md"
echo "   - Schema: supabase/migrations/001_initial_schema.sql"
echo "   - Sample Data: supabase/seed.sql"
echo "   - TypeScript Types: src/types/database.ts"
echo ""
echo "🛩️ Ready to build the future of aviation compliance!"
