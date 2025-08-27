@echo off
REM =====================================================
REM NEXUS AVIATION COMPLIANCE PLATFORM
REM Database Setup Script (Windows)
REM =====================================================

echo 🚀 Setting up Nexus Aviation Compliance Platform Database...

REM Check if Supabase CLI is installed
where supabase >nul 2>nul
if %errorlevel% neq 0 (
    echo ❌ Supabase CLI is not installed. Please install it first:
    echo    npm install -g supabase
    echo    or visit: https://supabase.com/docs/guides/cli
    pause
    exit /b 1
)

REM Check if we're in the right directory
if not exist "supabase\config.toml" (
    echo ❌ Please run this script from the project root directory
    pause
    exit /b 1
)

echo ✅ Supabase CLI found
echo ✅ Project configuration found

REM Start Supabase locally
echo 🔄 Starting Supabase locally...
supabase start

if %errorlevel% neq 0 (
    echo ❌ Failed to start Supabase. Please check the logs:
    echo    supabase logs
    pause
    exit /b 1
)

echo ✅ Supabase started successfully

REM Get connection details
echo 📊 Getting connection details...
supabase status

REM Apply the initial schema
echo 🔄 Applying database schema...
supabase db reset

if %errorlevel% neq 0 (
    echo ❌ Failed to apply schema. Please check the logs:
    echo    supabase logs
    pause
    exit /b 1
)

echo ✅ Database schema applied successfully

REM Seed with sample data
echo 🔄 Seeding database with sample data...
supabase db push --include-all

if %errorlevel% neq 0 (
    echo ❌ Failed to seed database. Please check the logs:
    echo    supabase logs
    pause
    exit /b 1
)

echo ✅ Sample data seeded successfully

REM Verify the setup
echo 🔍 Verifying database setup...
echo Running verification queries...

REM Connect to database and run verification
supabase db connect --command "SELECT 'Database Setup Complete!' as status; SELECT 'Tables created:' as info; SELECT table_name, table_type FROM information_schema.tables WHERE table_schema = 'public' ORDER BY table_name; SELECT 'Sample data counts:' as info; SELECT 'Organizations' as table_name, COUNT(*) as record_count FROM organizations UNION ALL SELECT 'Users', COUNT(*) FROM users UNION ALL SELECT 'Aircraft', COUNT(*) FROM aircraft UNION ALL SELECT 'Work Orders', COUNT(*) FROM work_orders UNION ALL SELECT 'Parts', COUNT(*) FROM parts;"

echo.
echo 🎉 Database setup completed successfully!
echo.
echo 📋 Next steps:
echo    1. Update your .env.local file with the connection details above
echo    2. Start your Next.js application: npm run dev
echo    3. Access the Supabase dashboard: http://localhost:54323
echo    4. Check the DATABASE_SETUP.md file for detailed information
echo.
echo 🔗 Useful commands:
echo    - View logs: supabase logs
echo    - Stop Supabase: supabase stop
echo    - Reset database: supabase db reset
echo    - Connect to database: supabase db connect
echo.
echo 📚 Documentation:
echo    - Database Setup Guide: DATABASE_SETUP.md
echo    - Schema: supabase\migrations\001_initial_schema.sql
echo    - Sample Data: supabase\seed.sql
echo    - TypeScript Types: src\types\database.ts
echo.
echo 🛩️ Ready to build the future of aviation compliance!
pause
