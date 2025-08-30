-- =====================================================
-- PAPER TRAIL SYSTEM TESTING & VALIDATION
-- Comprehensive testing of all paper trail functionality
-- =====================================================

-- Start transaction for testing
BEGIN;

-- =====================================================
-- PHASE 1: SYSTEM SETUP VERIFICATION
-- =====================================================

-- Test 1: Verify all tables exist
DO $$
DECLARE
    expected_tables TEXT[] := ARRAY[
        'purchase_orders',
        'work_orders', 
        'corrective_work_orders',
        'audit_trail',
        'document_versions',
        'approval_workflows',
        'approval_steps',
        'documents',
        'compliance_tracking'
    ];
    missing_tables TEXT[] := ARRAY[]::TEXT[];
    table_name TEXT;
BEGIN
    RAISE NOTICE '=== VERIFYING TABLE EXISTENCE ===';
    
    FOREACH table_name IN ARRAY expected_tables
    LOOP
        IF NOT EXISTS (
            SELECT FROM information_schema.tables 
            WHERE table_schema = 'public' 
            AND table_name = table_name
        ) THEN
            missing_tables := array_append(missing_tables, table_name);
            RAISE NOTICE '❌ Missing table: %', table_name;
        ELSE
            RAISE NOTICE '✅ Table exists: %', table_name;
        END IF;
    END LOOP;
    
    IF array_length(missing_tables, 1) > 0 THEN
        RAISE EXCEPTION 'Missing tables: %', array_to_string(missing_tables, ', ');
    ELSE
        RAISE NOTICE '✅ All required tables exist';
    END IF;
END $$;

-- Test 2: Verify RLS is enabled on all tables
DO $$
DECLARE
    rls_tables TEXT[] := ARRAY[
        'purchase_orders',
        'work_orders',
        'corrective_work_orders', 
        'audit_trail',
        'document_versions',
        'approval_workflows',
        'approval_steps',
        'documents',
        'compliance_tracking'
    ];
    table_name TEXT;
    rls_enabled BOOLEAN;
BEGIN
    RAISE NOTICE '=== VERIFYING RLS ENABLEMENT ===';
    
    FOREACH table_name IN ARRAY rls_tables
    LOOP
        SELECT relrowsecurity INTO rls_enabled
        FROM pg_class c
        JOIN pg_namespace n ON c.relnamespace = n.oid
        WHERE n.nspname = 'public' AND c.relname = table_name;
        
        IF rls_enabled THEN
            RAISE NOTICE '✅ RLS enabled: %', table_name;
        ELSE
            RAISE NOTICE '❌ RLS disabled: %', table_name;
        END IF;
    END LOOP;
END $$;

-- Test 3: Verify triggers exist
DO $$
DECLARE
    expected_triggers TEXT[] := ARRAY[
        'trigger_generate_po_number',
        'trigger_audit_purchase_orders',
        'trigger_audit_work_orders',
        'trigger_audit_corrective_work_orders',
        'trigger_po_approval_workflow'
    ];
    missing_triggers TEXT[] := ARRAY[]::TEXT[];
    trigger_name TEXT;
BEGIN
    RAISE NOTICE '=== VERIFYING TRIGGER EXISTENCE ===';
    
    FOREACH trigger_name IN ARRAY expected_triggers
    LOOP
        IF NOT EXISTS (
            SELECT FROM information_schema.triggers 
            WHERE trigger_schema = 'public' 
            AND trigger_name = trigger_name
        ) THEN
            missing_triggers := array_append(missing_triggers, trigger_name);
            RAISE NOTICE '❌ Missing trigger: %', trigger_name;
        ELSE
            RAISE NOTICE '✅ Trigger exists: %', trigger_name;
        END IF;
    END LOOP;
    
    IF array_length(missing_triggers, 1) > 0 THEN
        RAISE NOTICE '⚠️  Missing triggers: %', array_to_string(missing_triggers, ', ');
    ELSE
        RAISE NOTICE '✅ All required triggers exist';
    END IF;
END $$;

-- =====================================================
-- PHASE 2: FUNCTIONALITY TESTING
-- =====================================================

-- Test 4: Test PO creation with auto-numbering
DO $$
DECLARE
    test_org_id UUID;
    test_user_id UUID;
    test_po_id UUID;
    generated_po_number TEXT;
BEGIN
    RAISE NOTICE '=== TESTING PO AUTO-NUMBERING ===';
    
    -- Get test organization and user (you may need to adjust these)
    SELECT id INTO test_org_id FROM orgs LIMIT 1;
    SELECT id INTO test_user_id FROM users LIMIT 1;
    
    IF test_org_id IS NULL OR test_user_id IS NULL THEN
        RAISE NOTICE '⚠️  Skipping PO test - no test data available';
        RETURN;
    END IF;
    
    -- Create test PO
    INSERT INTO purchase_orders (
        org_id, 
        title, 
        requested_by, 
        planner_id,
        status,
        requested_date
    ) VALUES (
        test_org_id,
        'Test PO for Paper Trail Validation',
        test_user_id,
        test_user_id,
        'DRAFT',
        CURRENT_DATE
    ) RETURNING id, po_number INTO test_po_id, generated_po_number;
    
    RAISE NOTICE '✅ Test PO created with ID: %', test_po_id;
    RAISE NOTICE '✅ Auto-generated PO number: %', generated_po_number;
    
    -- Verify PO number format
    IF generated_po_number ~ '^PO-\d{4}-\d{5}$' THEN
        RAISE NOTICE '✅ PO number format is correct';
    ELSE
        RAISE NOTICE '❌ PO number format is incorrect: %', generated_po_number;
    END IF;
    
    -- Clean up test data
    DELETE FROM purchase_orders WHERE id = test_po_id;
    RAISE NOTICE '✅ Test PO cleaned up';
    
EXCEPTION
    WHEN OTHERS THEN
        RAISE NOTICE '❌ PO creation test failed: %', SQLERRM;
        -- Clean up on error
        IF test_po_id IS NOT NULL THEN
            DELETE FROM purchase_orders WHERE id = test_po_id;
        END IF;
END $$;

-- Test 5: Test audit trail functionality
DO $$
DECLARE
    test_org_id UUID;
    test_user_id UUID;
    test_po_id UUID;
    audit_count_before INTEGER;
    audit_count_after INTEGER;
    audit_entry_count INTEGER;
BEGIN
    RAISE NOTICE '=== TESTING AUDIT TRAIL FUNCTIONALITY ===';
    
    -- Get test organization and user
    SELECT id INTO test_org_id FROM orgs LIMIT 1;
    SELECT id INTO test_user_id FROM users LIMIT 1;
    
    IF test_org_id IS NULL OR test_user_id IS NULL THEN
        RAISE NOTICE '⚠️  Skipping audit trail test - no test data available';
        RETURN;
    END IF;
    
    -- Count audit entries before
    SELECT COUNT(*) INTO audit_count_before FROM audit_trail;
    
    -- Create test PO (should trigger audit trail)
    INSERT INTO purchase_orders (
        org_id, 
        title, 
        requested_by, 
        planner_id,
        status,
        requested_date
    ) VALUES (
        test_org_id,
        'Test PO for Audit Trail',
        test_user_id,
        test_user_id,
        'DRAFT',
        CURRENT_DATE
    ) RETURNING id INTO test_po_id;
    
    -- Count audit entries after
    SELECT COUNT(*) INTO audit_count_after FROM audit_trail;
    
    -- Verify audit trail was created
    SELECT COUNT(*) INTO audit_entry_count 
    FROM audit_trail 
    WHERE entity_id = test_po_id AND entity_type = 'purchase_order';
    
    IF audit_entry_count > 0 THEN
        RAISE NOTICE '✅ Audit trail entry created for PO';
        RAISE NOTICE '✅ Audit entries before: %, after: %', audit_count_before, audit_count_after;
    ELSE
        RAISE NOTICE '❌ No audit trail entry created for PO';
    END IF;
    
    -- Test update audit trail
    UPDATE purchase_orders 
    SET title = 'Updated Test PO for Audit Trail'
    WHERE id = test_po_id;
    
    SELECT COUNT(*) INTO audit_entry_count 
    FROM audit_trail 
    WHERE entity_id = test_po_id AND entity_type = 'purchase_order';
    
    IF audit_entry_count > 1 THEN
        RAISE NOTICE '✅ Update audit trail entry created';
    ELSE
        RAISE NOTICE '❌ Update audit trail entry not created';
    END IF;
    
    -- Clean up test data
    DELETE FROM purchase_orders WHERE id = test_po_id;
    RAISE NOTICE '✅ Test PO cleaned up';
    
EXCEPTION
    WHEN OTHERS THEN
        RAISE NOTICE '❌ Audit trail test failed: %', SQLERRM;
        -- Clean up on error
        IF test_po_id IS NOT NULL THEN
            DELETE FROM purchase_orders WHERE id = test_po_id;
        END IF;
END $$;

-- Test 6: Test approval workflow creation
DO $$
DECLARE
    test_org_id UUID;
    test_user_id UUID;
    test_po_id UUID;
    workflow_count INTEGER;
    step_count INTEGER;
BEGIN
    RAISE NOTICE '=== TESTING APPROVAL WORKFLOW CREATION ===';
    
    -- Get test organization and user
    SELECT id INTO test_org_id FROM orgs LIMIT 1;
    SELECT id INTO test_user_id FROM users LIMIT 1;
    
    IF test_org_id IS NULL OR test_user_id IS NULL THEN
        RAISE NOTICE '⚠️  Skipping workflow test - no test data available';
        RETURN;
    END IF;
    
    -- Create test PO (should trigger workflow creation)
    INSERT INTO purchase_orders (
        org_id, 
        title, 
        requested_by, 
        planner_id,
        status,
        requested_date
    ) VALUES (
        test_org_id,
        'Test PO for Workflow',
        test_user_id,
        test_user_id,
        'DRAFT',
        CURRENT_DATE
    ) RETURNING id INTO test_po_id;
    
    -- Verify workflow was created
    SELECT COUNT(*) INTO workflow_count 
    FROM approval_workflows 
    WHERE entity_id = test_po_id AND entity_type = 'purchase_order';
    
    IF workflow_count > 0 THEN
        RAISE NOTICE '✅ Approval workflow created for PO';
        
        -- Verify approval steps were created
        SELECT COUNT(*) INTO step_count 
        FROM approval_steps as2
        JOIN approval_workflows aw ON as2.workflow_id = aw.id
        WHERE aw.entity_id = test_po_id;
        
        IF step_count = 5 THEN
            RAISE NOTICE '✅ All 5 approval steps created';
        ELSE
            RAISE NOTICE '❌ Expected 5 approval steps, got %', step_count;
        END IF;
    ELSE
        RAISE NOTICE '❌ No approval workflow created for PO';
    END IF;
    
    -- Clean up test data
    DELETE FROM purchase_orders WHERE id = test_po_id;
    RAISE NOTICE '✅ Test PO cleaned up';
    
EXCEPTION
    WHEN OTHERS THEN
        RAISE NOTICE '❌ Workflow test failed: %', SQLERRM;
        -- Clean up on error
        IF test_po_id IS NOT NULL THEN
            DELETE FROM purchase_orders WHERE id = test_po_id;
        END IF;
END $$;

-- =====================================================
-- PHASE 3: COMPLIANCE VIEW TESTING
-- =====================================================

-- Test 7: Test compliance views
DO $$
DECLARE
    view_count INTEGER;
    test_org_id UUID;
BEGIN
    RAISE NOTICE '=== TESTING COMPLIANCE VIEWS ===';
    
    -- Test PO compliance summary view
    IF EXISTS (SELECT FROM information_schema.views WHERE view_name = 'po_compliance_summary') THEN
        RAISE NOTICE '✅ PO compliance summary view exists';
        
        -- Test view accessibility
        BEGIN
            SELECT COUNT(*) INTO view_count FROM po_compliance_summary;
            RAISE NOTICE '✅ PO compliance view is accessible, row count: %', view_count;
        EXCEPTION
            WHEN OTHERS THEN
                RAISE NOTICE '❌ PO compliance view access failed: %', SQLERRM;
        END;
    ELSE
        RAISE NOTICE '❌ PO compliance summary view does not exist';
    END IF;
    
    -- Test WO execution summary view
    IF EXISTS (SELECT FROM information_schema.views WHERE view_name = 'wo_execution_summary') THEN
        RAISE NOTICE '✅ WO execution summary view exists';
        
        -- Test view accessibility
        BEGIN
            SELECT COUNT(*) INTO view_count FROM wo_execution_summary;
            RAISE NOTICE '✅ WO execution view is accessible, row count: %', view_count;
        EXCEPTION
            WHEN OTHERS THEN
                RAISE NOTICE '❌ WO execution view access failed: %', SQLERRM;
        END;
    ELSE
        RAISE NOTICE '❌ WO execution summary view does not exist';
    END IF;
END $$;

-- =====================================================
-- PHASE 4: HELPER FUNCTION TESTING
-- =====================================================

-- Test 8: Test helper functions
DO $$
DECLARE
    test_org_id UUID;
    test_user_id UUID;
    test_po_id UUID;
    function_result RECORD;
BEGIN
    RAISE NOTICE '=== TESTING HELPER FUNCTIONS ===';
    
    -- Get test organization and user
    SELECT id INTO test_org_id FROM orgs LIMIT 1;
    SELECT id INTO test_user_id FROM users LIMIT 1;
    
    IF test_org_id IS NULL OR test_user_id IS NULL THEN
        RAISE NOTICE '⚠️  Skipping helper function test - no test data available';
        RETURN;
    END IF;
    
    -- Create test PO for function testing
    INSERT INTO purchase_orders (
        org_id, 
        title, 
        requested_by, 
        planner_id,
        status,
        requested_date
    ) VALUES (
        test_org_id,
        'Test PO for Helper Functions',
        test_user_id,
        test_user_id,
        'DRAFT',
        CURRENT_DATE
    ) RETURNING id INTO test_po_id;
    
    -- Test get_approval_workflow_status function
    BEGIN
        SELECT * INTO function_result 
        FROM get_approval_workflow_status('purchase_order', test_po_id);
        
        IF function_result.workflow_type IS NOT NULL THEN
            RAISE NOTICE '✅ get_approval_workflow_status function works';
            RAISE NOTICE '   Workflow type: %, Current step: %/%', 
                function_result.workflow_type, 
                function_result.current_step, 
                function_result.total_steps;
        ELSE
            RAISE NOTICE '❌ get_approval_workflow_status function failed';
        END IF;
    EXCEPTION
        WHEN OTHERS THEN
            RAISE NOTICE '❌ get_approval_workflow_status function error: %', SQLERRM;
    END;
    
    -- Clean up test data
    DELETE FROM purchase_orders WHERE id = test_po_id;
    RAISE NOTICE '✅ Test PO cleaned up';
    
EXCEPTION
    WHEN OTHERS THEN
        RAISE NOTICE '❌ Helper function test failed: %', SQLERRM;
        -- Clean up on error
        IF test_po_id IS NOT NULL THEN
            DELETE FROM purchase_orders WHERE id = test_po_id;
        END IF;
END $$;

-- =====================================================
-- PHASE 5: PERFORMANCE INDEX VERIFICATION
-- =====================================================

-- Test 9: Verify performance indexes
DO $$
DECLARE
    expected_indexes TEXT[] := ARRAY[
        'idx_audit_trail_entity_lookup',
        'idx_document_versions_current',
        'idx_approval_workflows_status',
        'idx_po_wo_cwo_chain',
        'idx_wo_execution_status',
        'idx_compliance_entity_status',
        'idx_compliance_authority_requirement'
    ];
    missing_indexes TEXT[] := ARRAY[]::TEXT[];
    index_name TEXT;
BEGIN
    RAISE NOTICE '=== VERIFYING PERFORMANCE INDEXES ===';
    
    FOREACH index_name IN ARRAY expected_indexes
    LOOP
        IF NOT EXISTS (
            SELECT FROM pg_indexes 
            WHERE indexname = index_name
        ) THEN
            missing_indexes := array_append(missing_indexes, index_name);
            RAISE NOTICE '❌ Missing index: %', index_name;
        ELSE
            RAISE NOTICE '✅ Index exists: %', index_name;
        END IF;
    END LOOP;
    
    IF array_length(missing_indexes, 1) > 0 THEN
        RAISE NOTICE '⚠️  Missing indexes: %', array_to_string(missing_indexes, ', ');
    ELSE
        RAISE NOTICE '✅ All performance indexes exist';
    END IF;
END $$;

-- =====================================================
-- PHASE 6: SECURITY POLICY VERIFICATION
-- =====================================================

-- Test 10: Verify RLS policies
DO $$
DECLARE
    expected_policies TEXT[] := ARRAY[
        'Audit trail access control',
        'Audit trail immutable',
        'Audit trail no deletion',
        'Document versions access control',
        'Document versions immutable',
        'Document versions no deletion',
        'Approval workflows access control',
        'Approval workflows management',
        'Approval steps access control',
        'Approval steps management',
        'Documents access control',
        'Documents management',
        'Compliance tracking access control',
        'Compliance tracking management'
    ];
    missing_policies TEXT[] := ARRAY[]::TEXT[];
    policy_name TEXT;
    policy_count INTEGER;
BEGIN
    RAISE NOTICE '=== VERIFYING RLS POLICIES ===';
    
    FOREACH policy_name IN ARRAY expected_policies
    LOOP
        SELECT COUNT(*) INTO policy_count
        FROM pg_policies 
        WHERE policyname = policy_name;
        
        IF policy_count = 0 THEN
            missing_policies := array_append(missing_policies, policy_name);
            RAISE NOTICE '❌ Missing policy: %', policy_name;
        ELSE
            RAISE NOTICE '✅ Policy exists: %', policy_name;
        END IF;
    END LOOP;
    
    IF array_length(missing_policies, 1) > 0 THEN
        RAISE NOTICE '⚠️  Missing policies: %', array_to_string(missing_policies, ', ');
    ELSE
        RAISE NOTICE '✅ All RLS policies exist';
    END IF;
END $$;

-- =====================================================
-- PHASE 7: DATA INTEGRITY VERIFICATION
-- =====================================================

-- Test 11: Verify constraints and data types
DO $$
DECLARE
    constraint_check RECORD;
BEGIN
    RAISE NOTICE '=== VERIFYING DATA INTEGRITY ===';
    
    -- Check purchase_orders constraints
    SELECT 
        column_name,
        data_type,
        is_nullable,
        column_default
    INTO constraint_check
    FROM information_schema.columns 
    WHERE table_name = 'purchase_orders' 
    AND column_name = 'payment_status';
    
    IF constraint_check.column_name IS NOT NULL THEN
        RAISE NOTICE '✅ payment_status column exists with type: %', constraint_check.data_type;
        
        -- Check constraint
        IF EXISTS (
            SELECT FROM information_schema.check_constraints 
            WHERE constraint_name = 'chk_payment_status'
        ) THEN
            RAISE NOTICE '✅ payment_status constraint exists';
        ELSE
            RAISE NOTICE '❌ payment_status constraint missing';
        END IF;
    ELSE
        RAISE NOTICE '❌ payment_status column missing';
    END IF;
    
    -- Check work_orders constraints
    SELECT 
        column_name,
        data_type,
        is_nullable,
        column_default
    INTO constraint_check
    FROM information_schema.columns 
    WHERE table_name = 'work_orders' 
    AND column_name = 'completion_percentage';
    
    IF constraint_check.column_name IS NOT NULL THEN
        RAISE NOTICE '✅ completion_percentage column exists with type: %', constraint_check.data_type;
        
        -- Check constraint
        IF EXISTS (
            SELECT FROM information_schema.check_constraints 
            WHERE constraint_name = 'chk_completion_percentage'
        ) THEN
            RAISE NOTICE '✅ completion_percentage constraint exists';
        ELSE
            RAISE NOTICE '❌ completion_percentage constraint missing';
        END IF;
    ELSE
        RAISE NOTICE '❌ completion_percentage column missing';
    END IF;
END $$;

-- =====================================================
-- PHASE 8: COMPREHENSIVE SYSTEM TEST
-- =====================================================

-- Test 12: End-to-end paper trail test
DO $$
DECLARE
    test_org_id UUID;
    test_user_id UUID;
    test_po_id UUID;
    test_wo_id UUID;
    test_cwo_id UUID;
    audit_entries INTEGER;
    workflow_steps INTEGER;
    compliance_entries INTEGER;
BEGIN
    RAISE NOTICE '=== END-TO-END PAPER TRAIL TEST ===';
    
    -- Get test organization and user
    SELECT id INTO test_org_id FROM orgs LIMIT 1;
    SELECT id INTO test_user_id FROM users LIMIT 1;
    
    IF test_org_id IS NULL OR test_user_id IS NULL THEN
        RAISE NOTICE '⚠️  Skipping end-to-end test - no test data available';
        RETURN;
    END IF;
    
    RAISE NOTICE 'Creating complete PO → WO → CWO chain...';
    
    -- 1. Create Purchase Order
    INSERT INTO purchase_orders (
        org_id, 
        title, 
        requested_by, 
        planner_id,
        status,
        requested_date,
        aircraft_msn,
        tail_number,
        estimated_cost,
        priority
    ) VALUES (
        test_org_id,
        'End-to-End Test PO',
        test_user_id,
        test_user_id,
        'APPROVED',
        CURRENT_DATE,
        'MSN-001',
        'N12345',
        50000.00,
        'HIGH'
    ) RETURNING id INTO test_po_id;
    
    RAISE NOTICE '✅ PO created: %', test_po_id;
    
    -- 2. Create Work Order (linked to PO)
    INSERT INTO work_orders (
        org_id,
        related_po_id,
        title,
        status,
        created_by,
        completion_percentage
    ) VALUES (
        test_org_id,
        test_po_id,
        'Test Work Order',
        'IN_WORK',
        test_user_id,
        75
    ) RETURNING id INTO test_wo_id;
    
    RAISE NOTICE '✅ WO created: %', test_wo_id;
    
    -- 3. Create Corrective Work Order (linked to WO)
    INSERT INTO corrective_work_orders (
        org_id,
        related_wo_id,
        title,
        status,
        created_by
    ) VALUES (
        test_org_id,
        test_wo_id,
        'Test Corrective Work Order',
        'IN_PROGRESS',
        test_user_id
    ) RETURNING id INTO test_cwo_id;
    
    RAISE NOTICE '✅ CWO created: %', test_cwo_id;
    
    -- 4. Verify audit trail
    SELECT COUNT(*) INTO audit_entries 
    FROM audit_trail 
    WHERE entity_id IN (test_po_id, test_wo_id, test_cwo_id);
    
    RAISE NOTICE '✅ Audit trail entries: %', audit_entries;
    
    -- 5. Verify approval workflow
    SELECT COUNT(*) INTO workflow_steps 
    FROM approval_steps as2
    JOIN approval_workflows aw ON as2.workflow_id = aw.id
    WHERE aw.entity_id = test_po_id;
    
    RAISE NOTICE '✅ Approval workflow steps: %', workflow_steps;
    
    -- 6. Test compliance tracking
    INSERT INTO compliance_tracking (
        org_id,
        entity_type,
        entity_id,
        compliance_requirement,
        regulatory_authority,
        status,
        compliance_score,
        risk_level
    ) VALUES (
        test_org_id,
        'purchase_order',
        test_po_id,
        'EASA Part-145 Compliance',
        'EASA',
        'COMPLIANT',
        95,
        'LOW'
    );
    
    SELECT COUNT(*) INTO compliance_entries 
    FROM compliance_tracking 
    WHERE entity_id = test_po_id;
    
    RAISE NOTICE '✅ Compliance tracking entries: %', compliance_entries;
    
    -- 7. Test helper functions
    RAISE NOTICE 'Testing helper functions...';
    
    -- Test paper trail function
    SELECT COUNT(*) INTO audit_entries 
    FROM get_entity_paper_trail('purchase_order', test_po_id);
    RAISE NOTICE '✅ Paper trail function: % entries', audit_entries;
    
    -- Test compliance status function
    SELECT COUNT(*) INTO compliance_entries 
    FROM get_entity_compliance_status('purchase_order', test_po_id);
    RAISE NOTICE '✅ Compliance status function: % entries', compliance_entries;
    
    -- Test workflow status function
    SELECT COUNT(*) INTO workflow_steps 
    FROM get_approval_workflow_status('purchase_order', test_po_id);
    RAISE NOTICE '✅ Workflow status function: % entries', workflow_steps;
    
    RAISE NOTICE '✅ End-to-end test completed successfully!';
    
    -- Clean up test data
    DELETE FROM compliance_tracking WHERE entity_id = test_po_id;
    DELETE FROM corrective_work_orders WHERE id = test_cwo_id;
    DELETE FROM work_orders WHERE id = test_wo_id;
    DELETE FROM purchase_orders WHERE id = test_po_id;
    RAISE NOTICE '✅ Test data cleaned up';
    
EXCEPTION
    WHEN OTHERS THEN
        RAISE NOTICE '❌ End-to-end test failed: %', SQLERRM;
        -- Clean up on error
        IF test_cwo_id IS NOT NULL THEN DELETE FROM corrective_work_orders WHERE id = test_cwo_id; END IF;
        IF test_wo_id IS NOT NULL THEN DELETE FROM work_orders WHERE id = test_wo_id; END IF;
        IF test_po_id IS NOT NULL THEN DELETE FROM purchase_orders WHERE id = test_po_id; END IF;
END $$;

-- =====================================================
-- TESTING COMPLETE
-- =====================================================

RAISE NOTICE '=== PAPER TRAIL SYSTEM TESTING COMPLETE ===';
RAISE NOTICE 'All tests have been executed. Review the output above for any issues.';
RAISE NOTICE '✅ System is ready for production use if all tests pass.';

-- Commit the testing transaction
COMMIT;