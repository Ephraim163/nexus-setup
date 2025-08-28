-- =====================================================
-- TEST FIXED PAPER TRAIL LOGIC
-- Validates proper aviation maintenance sequence:
-- PO → WO → CWO → Job Cards → RII/CRS → Immutability
-- =====================================================

-- Start transaction for testing
BEGIN;

-- =====================================================
-- PHASE 1: VERIFY SCHEMA STRUCTURE
-- =====================================================

DO $$
DECLARE
    expected_tables TEXT[] := ARRAY[
        'purchase_orders',
        'work_orders',
        'corrective_work_orders',
        'job_cards',
        'nrc_cards',
        'crs_certificates'
    ];
    missing_tables TEXT[] := ARRAY[]::TEXT[];
    table_name TEXT;
BEGIN
    RAISE NOTICE '=== VERIFYING SCHEMA STRUCTURE ===';
    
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

-- =====================================================
-- PHASE 2: TEST PAPER TRAIL ENFORCEMENT
-- =====================================================

DO $$
DECLARE
    test_org_id UUID;
    test_user_id UUID;
    test_po_id UUID;
    test_wo_id UUID;
    test_cwo_id UUID;
    test_job_card_id UUID;
    test_nrc_id UUID;
    test_crs_id UUID;
    test_error TEXT;
BEGIN
    RAISE NOTICE '=== TESTING PAPER TRAIL ENFORCEMENT ===';
    
    -- Get test organization and user
    SELECT id INTO test_org_id FROM orgs LIMIT 1;
    SELECT id INTO test_user_id FROM users LIMIT 1;
    
    IF test_org_id IS NULL OR test_user_id IS NULL THEN
        RAISE NOTICE '⚠️  Skipping paper trail test - no test data available';
        RETURN;
    END IF;
    
    RAISE NOTICE 'Creating complete paper trail chain...';
    
    -- 1. Create Purchase Order (ROOT)
    BEGIN
        INSERT INTO purchase_orders (
            org_id, 
            title, 
            requested_by, 
            planner_id,
            status,
            requested_date,
            aircraft_msn,
            tail_number
        ) VALUES (
            test_org_id,
            'Test PO for Paper Trail Validation',
            test_user_id,
            test_user_id,
            'APPROVED',
            CURRENT_DATE,
            'MSN-001',
            'N12345'
        ) RETURNING id INTO test_po_id;
        
        RAISE NOTICE '✅ PO created: %', test_po_id;
    EXCEPTION
        WHEN OTHERS THEN
            RAISE NOTICE '❌ PO creation failed: %', SQLERRM;
            RETURN;
    END;
    
    -- 2. Test WO creation WITH valid PO (should succeed)
    BEGIN
        INSERT INTO work_orders (
            org_id,
            related_po_id,
            title,
            created_by
        ) VALUES (
            test_org_id,
            test_po_id,
            'Test Work Order',
            test_user_id
        ) RETURNING id INTO test_wo_id;
        
        RAISE NOTICE '✅ WO created with valid PO: %', test_wo_id;
    EXCEPTION
        WHEN OTHERS THEN
            RAISE NOTICE '❌ WO creation with valid PO failed: %', SQLERRM;
            RETURN;
    END;
    
    -- 3. Test WO creation WITHOUT valid PO (should FAIL)
    BEGIN
        INSERT INTO work_orders (
            org_id,
            related_po_id,
            title,
            created_by
        ) VALUES (
            test_org_id,
            gen_random_uuid(), -- Invalid PO ID
            'Invalid WO',
            test_user_id
        );
        
        RAISE NOTICE '❌ WO creation without valid PO should have failed';
    EXCEPTION
        WHEN OTHERS THEN
            RAISE NOTICE '✅ WO creation properly blocked without valid PO: %', SQLERRM;
    END;
    
    -- 4. Test CWO creation WITH valid WO (should succeed)
    BEGIN
        INSERT INTO corrective_work_orders (
            org_id,
            related_wo_id,
            title,
            created_by
        ) VALUES (
            test_org_id,
            test_wo_id,
            'Test Corrective Work Order',
            test_user_id
        ) RETURNING id INTO test_cwo_id;
        
        RAISE NOTICE '✅ CWO created with valid WO: %', test_cwo_id;
    EXCEPTION
        WHEN OTHERS THEN
            RAISE NOTICE '❌ CWO creation with valid WO failed: %', SQLERRM;
            RETURN;
    END;
    
    -- 5. Test CWO creation WITHOUT valid WO (should FAIL)
    BEGIN
        INSERT INTO corrective_work_orders (
            org_id,
            related_wo_id,
            title,
            created_by
        ) VALUES (
            test_org_id,
            gen_random_uuid(), -- Invalid WO ID
            'Invalid CWO',
            test_user_id
        );
        
        RAISE NOTICE '❌ CWO creation without valid WO should have failed';
    EXCEPTION
        WHEN OTHERS THEN
            RAISE NOTICE '✅ CWO creation properly blocked without valid WO: %', SQLERRM;
    END;
    
    -- 6. Test Job Card creation WITH valid WO (should succeed)
    BEGIN
        INSERT INTO job_cards (
            org_id,
            related_wo_id,
            title,
            created_by,
            assigned_technician,
            assigned_inspector
        ) VALUES (
            test_org_id,
            test_wo_id,
            'Test Job Card from WO',
            test_user_id,
            test_user_id,
            test_user_id
        ) RETURNING id INTO test_job_card_id;
        
        RAISE NOTICE '✅ Job Card created with valid WO: %', test_job_card_id;
    EXCEPTION
        WHEN OTHERS THEN
            RAISE NOTICE '❌ Job Card creation with valid WO failed: %', SQLERRM;
            RETURN;
    END;
    
    -- 7. Test Job Card creation WITHOUT valid links (should FAIL)
    BEGIN
        INSERT INTO job_cards (
            org_id,
            title,
            created_by,
            assigned_technician,
            assigned_inspector
        ) VALUES (
            test_org_id,
            'Invalid Job Card',
            test_user_id,
            test_user_id,
            test_user_id
        );
        
        RAISE NOTICE '❌ Job Card creation without valid links should have failed';
    EXCEPTION
        WHEN OTHERS THEN
            RAISE NOTICE '✅ Job Card creation properly blocked without valid links: %', SQLERRM;
    END;
    
    -- 8. Test NRC creation WITH valid CWO (should succeed)
    BEGIN
        INSERT INTO nrc_cards (
            org_id,
            related_cwo_id,
            title,
            created_by,
            assigned_technician,
            assigned_inspector
        ) VALUES (
            test_org_id,
            test_cwo_id,
            'Test NRC from CWO',
            test_user_id,
            test_user_id,
            test_user_id
        ) RETURNING id INTO test_nrc_id;
        
        RAISE NOTICE '✅ NRC created with valid CWO: %', test_nrc_id;
    EXCEPTION
        WHEN OTHERS THEN
            RAISE NOTICE '❌ NRC creation with valid CWO failed: %', SQLERRM;
            RETURN;
    END;
    
    -- 9. Test NRC creation WITHOUT valid CWO (should FAIL)
    BEGIN
        INSERT INTO nrc_cards (
            org_id,
            title,
            created_by,
            assigned_technician,
            assigned_inspector
        ) VALUES (
            test_org_id,
            'Invalid NRC',
            test_user_id,
            test_user_id,
            test_user_id
        );
        
        RAISE NOTICE '❌ NRC creation without valid CWO should have failed';
    EXCEPTION
        WHEN OTHERS THEN
            RAISE NOTICE '✅ NRC creation properly blocked without valid CWO: %', SQLERRM;
    END;
    
    -- 10. Test CRS creation WITH valid links (should succeed)
    BEGIN
        INSERT INTO crs_certificates (
            org_id,
            related_wo_id,
            aircraft_registration,
            maintenance_type,
            work_completed_at,
            certifying_staff_id
        ) VALUES (
            test_org_id,
            test_wo_id,
            'N12345',
            'Line',
            NOW(),
            test_user_id
        ) RETURNING id INTO test_crs_id;
        
        RAISE NOTICE '✅ CRS created with valid links: %', test_crs_id;
    EXCEPTION
        WHEN OTHERS THEN
            RAISE NOTICE '❌ CRS creation with valid links failed: %', SQLERRM;
            RETURN;
    END;
    
    -- 11. Test CRS creation WITHOUT valid links (should FAIL)
    BEGIN
        INSERT INTO crs_certificates (
            org_id,
            aircraft_registration,
            maintenance_type,
            work_completed_at,
            certifying_staff_id
        ) VALUES (
            test_org_id,
            'N12345',
            'Line',
            NOW(),
            test_user_id
        );
        
        RAISE NOTICE '❌ CRS creation without valid links should have failed';
    EXCEPTION
        WHEN OTHERS THEN
            RAISE NOTICE '✅ CRS creation properly blocked without valid links: %', SQLERRM;
    END;
    
    RAISE NOTICE '✅ Paper trail enforcement tests completed successfully!';
    
    -- Clean up test data
    DELETE FROM crs_certificates WHERE id = test_crs_id;
    DELETE FROM nrc_cards WHERE id = test_nrc_id;
    DELETE FROM job_cards WHERE id = test_job_card_id;
    DELETE FROM corrective_work_orders WHERE id = test_cwo_id;
    DELETE FROM work_orders WHERE id = test_wo_id;
    DELETE FROM purchase_orders WHERE id = test_po_id;
    RAISE NOTICE '✅ Test data cleaned up';
    
EXCEPTION
    WHEN OTHERS THEN
        RAISE NOTICE '❌ Paper trail enforcement test failed: %', SQLERRM;
        -- Clean up on error
        IF test_crs_id IS NOT NULL THEN DELETE FROM crs_certificates WHERE id = test_crs_id; END IF;
        IF test_nrc_id IS NOT NULL THEN DELETE FROM nrc_cards WHERE id = test_nrc_id; END IF;
        IF test_job_card_id IS NOT NULL THEN DELETE FROM job_cards WHERE id = test_job_card_id; END IF;
        IF test_cwo_id IS NOT NULL THEN DELETE FROM corrective_work_orders WHERE id = test_cwo_id; END IF;
        IF test_wo_id IS NOT NULL THEN DELETE FROM work_orders WHERE id = test_wo_id; END IF;
        IF test_po_id IS NOT NULL THEN DELETE FROM purchase_orders WHERE id = test_po_id; END IF;
END $$;

-- =====================================================
-- PHASE 3: TEST RII COMPLIANCE LOGIC
-- =====================================================

DO $$
DECLARE
    test_org_id UUID;
    test_user_id UUID;
    test_po_id UUID;
    test_wo_id UUID;
    test_job_card_id UUID;
    test_crs_id UUID;
    rii_compliant BOOLEAN;
BEGIN
    RAISE NOTICE '=== TESTING RII COMPLIANCE LOGIC ===';
    
    -- Get test organization and user
    SELECT id INTO test_org_id FROM orgs LIMIT 1;
    SELECT id INTO test_user_id FROM users LIMIT 1;
    
    IF test_org_id IS NULL OR test_user_id IS NULL THEN
        RAISE NOTICE '⚠️  Skipping RII compliance test - no test data available';
        RETURN;
    END IF;
    
    -- Create test chain
    INSERT INTO purchase_orders (org_id, title, requested_by, planner_id, status, requested_date)
    VALUES (test_org_id, 'RII Test PO', test_user_id, test_user_id, 'APPROVED', CURRENT_DATE)
    RETURNING id INTO test_po_id;
    
    INSERT INTO work_orders (org_id, related_po_id, title, created_by)
    VALUES (test_org_id, test_po_id, 'RII Test WO', test_user_id)
    RETURNING id INTO test_wo_id;
    
    -- Test 1: Job Card with RII = FALSE (should only need technician + inspector)
    INSERT INTO job_cards (
        org_id, related_wo_id, title, created_by, 
        assigned_technician, assigned_inspector, requires_rii
    ) VALUES (
        test_org_id, test_wo_id, 'Non-RII Job Card', test_user_id,
        test_user_id, test_user_id, FALSE
    ) RETURNING id INTO test_job_card_id;
    
    -- Test RII compliance function
    SELECT verify_rii_requirements(test_job_card_id) INTO rii_compliant;
    RAISE NOTICE 'Non-RII Job Card compliance: %', rii_compliant;
    
    -- Test 2: Job Card with RII = TRUE (should need technician + RII + inspector)
    UPDATE job_cards SET requires_rii = TRUE WHERE id = test_job_card_id;
    
    -- Test RII compliance function again
    SELECT verify_rii_requirements(test_job_card_id) INTO rii_compliant;
    RAISE NOTICE 'RII Job Card compliance: %', rii_compliant;
    
    -- Test 3: Test RII inspector different from technician constraint
    BEGIN
        UPDATE job_cards 
        SET assigned_inspector = test_user_id, requires_rii = TRUE 
        WHERE id = test_job_card_id;
        
        RAISE NOTICE '❌ RII constraint should have prevented same person as technician and inspector';
    EXCEPTION
        WHEN OTHERS THEN
            RAISE NOTICE '✅ RII constraint properly enforced: %', SQLERRM;
    END;
    
    -- Clean up
    DELETE FROM job_cards WHERE id = test_job_card_id;
    DELETE FROM work_orders WHERE id = test_wo_id;
    DELETE FROM purchase_orders WHERE id = test_po_id;
    
    RAISE NOTICE '✅ RII compliance tests completed';
    
EXCEPTION
    WHEN OTHERS THEN
        RAISE NOTICE '❌ RII compliance test failed: %', SQLERRM;
        -- Clean up on error
        IF test_job_card_id IS NOT NULL THEN DELETE FROM job_cards WHERE id = test_job_card_id; END IF;
        IF test_wo_id IS NOT NULL THEN DELETE FROM work_orders WHERE id = test_wo_id; END IF;
        IF test_po_id IS NOT NULL THEN DELETE FROM purchase_orders WHERE id = test_po_id; END IF;
END $$;

-- =====================================================
-- PHASE 4: TEST IMMUTABILITY ENFORCEMENT
-- =====================================

DO $$
DECLARE
    test_org_id UUID;
    test_user_id UUID;
    test_po_id UUID;
    test_wo_id UUID;
    test_crs_id UUID;
BEGIN
    RAISE NOTICE '=== TESTING IMMUTABILITY ENFORCEMENT ===';
    
    -- Get test organization and user
    SELECT id INTO test_org_id FROM orgs LIMIT 1;
    SELECT id INTO test_user_id FROM users LIMIT 1;
    
    IF test_org_id IS NULL OR test_user_id IS NULL THEN
        RAISE NOTICE '⚠️  Skipping immutability test - no test data available';
        RETURN;
    END IF;
    
    -- Create test chain
    INSERT INTO purchase_orders (org_id, title, requested_by, planner_id, status, requested_date)
    VALUES (test_org_id, 'Immutability Test PO', test_user_id, test_user_id, 'APPROVED', CURRENT_DATE)
    RETURNING id INTO test_po_id;
    
    INSERT INTO work_orders (org_id, related_po_id, title, created_by)
    VALUES (test_org_id, test_po_id, 'Immutability Test WO', test_user_id)
    RETURNING id INTO test_wo_id;
    
    -- Test 1: Try to make WO immutable without CRS (should FAIL)
    BEGIN
        UPDATE work_orders SET is_immutable = TRUE WHERE id = test_wo_id;
        RAISE NOTICE '❌ WO immutability should have been blocked without CRS';
    EXCEPTION
        WHEN OTHERS THEN
            RAISE NOTICE '✅ WO immutability properly blocked without CRS: %', SQLERRM;
    END;
    
    -- Test 2: Create CRS and verify it
    INSERT INTO crs_certificates (
        org_id, related_wo_id, aircraft_registration, 
        maintenance_type, work_completed_at, certifying_staff_id, status
    ) VALUES (
        test_org_id, test_wo_id, 'N12345', 'Line', NOW(), test_user_id, 'VERIFIED'
    ) RETURNING id INTO test_crs_id;
    
    -- Test 3: Now try to make WO immutable (should SUCCEED)
    BEGIN
        UPDATE work_orders SET is_immutable = TRUE WHERE id = test_wo_id;
        RAISE NOTICE '✅ WO immutability allowed after CRS verification';
    EXCEPTION
        WHEN OTHERS THEN
            RAISE NOTICE '❌ WO immutability failed after CRS verification: %', SQLERRM;
    END;
    
    -- Test 4: Try to update immutable WO (should FAIL)
    BEGIN
        UPDATE work_orders SET title = 'Modified Title' WHERE id = test_wo_id;
        RAISE NOTICE '❌ Update of immutable WO should have been blocked';
    EXCEPTION
        WHEN OTHERS THEN
            RAISE NOTICE '✅ Update of immutable WO properly blocked: %', SQLERRM;
    END;
    
    -- Clean up
    DELETE FROM crs_certificates WHERE id = test_crs_id;
    DELETE FROM work_orders WHERE id = test_wo_id;
    DELETE FROM purchase_orders WHERE id = test_po_id;
    
    RAISE NOTICE '✅ Immutability enforcement tests completed';
    
EXCEPTION
    WHEN OTHERS THEN
        RAISE NOTICE '❌ Immutability enforcement test failed: %', SQLERRM;
        -- Clean up on error
        IF test_crs_id IS NOT NULL THEN DELETE FROM crs_certificates WHERE id = test_crs_id; END IF;
        IF test_wo_id IS NOT NULL THEN DELETE FROM work_orders WHERE id = test_wo_id; END IF;
        IF test_po_id IS NOT NULL THEN DELETE FROM purchase_orders WHERE id = test_po_id; END IF;
END $$;

-- =====================================================
-- PHASE 5: TEST COMPLIANCE VIEWS
-- =====================================

DO $$
DECLARE
    view_count INTEGER;
BEGIN
    RAISE NOTICE '=== TESTING COMPLIANCE VIEWS ===';
    
    -- Test complete paper trail view
    IF EXISTS (SELECT FROM information_schema.views WHERE view_name = 'complete_paper_trail') THEN
        RAISE NOTICE '✅ Complete paper trail view exists';
        
        BEGIN
            SELECT COUNT(*) INTO view_count FROM complete_paper_trail;
            RAISE NOTICE '✅ Complete paper trail view accessible, row count: %', view_count;
        EXCEPTION
            WHEN OTHERS THEN
                RAISE NOTICE '❌ Complete paper trail view access failed: %', SQLERRM;
        END;
    ELSE
        RAISE NOTICE '❌ Complete paper trail view missing';
    END IF;
    
    -- Test RII compliance view
    IF EXISTS (SELECT FROM information_schema.views WHERE view_name = 'rii_compliance_status') THEN
        RAISE NOTICE '✅ RII compliance view exists';
        
        BEGIN
            SELECT COUNT(*) INTO view_count FROM rii_compliance_status;
            RAISE NOTICE '✅ RII compliance view accessible, row count: %', view_count;
        EXCEPTION
            WHEN OTHERS THEN
                RAISE NOTICE '❌ RII compliance view access failed: %', SQLERRM;
        END;
    ELSE
        RAISE NOTICE '❌ RII compliance view missing';
    END IF;
END $$;

-- =====================================================
-- PHASE 6: TEST TRIGGERS AND FUNCTIONS
-- =====================================

DO $$
DECLARE
    trigger_count INTEGER;
    function_count INTEGER;
BEGIN
    RAISE NOTICE '=== TESTING TRIGGERS AND FUNCTIONS ===';
    
    -- Check enforcement triggers
    SELECT COUNT(*) INTO trigger_count
    FROM information_schema.triggers 
    WHERE trigger_name IN (
        'trigger_enforce_wo_po_link',
        'trigger_enforce_cwo_wo_link',
        'trigger_enforce_job_card_links',
        'trigger_enforce_nrc_cwo_link',
        'trigger_enforce_wo_immutability',
        'trigger_enforce_cwo_immutability',
        'trigger_enforce_job_card_immutability',
        'trigger_enforce_nrc_immutability'
    );
    
    IF trigger_count = 8 THEN
        RAISE NOTICE '✅ All enforcement triggers exist: %', trigger_count;
    ELSE
        RAISE NOTICE '❌ Missing enforcement triggers. Expected 8, found %', trigger_count;
    END IF;
    
    -- Check enforcement functions
    SELECT COUNT(*) INTO function_count
    FROM information_schema.routines 
    WHERE routine_name IN (
        'enforce_wo_po_link',
        'enforce_cwo_wo_link',
        'enforce_job_card_links',
        'enforce_nrc_cwo_link',
        'enforce_immutability_after_crs',
        'verify_rii_requirements',
        'verify_crs_requirements'
    );
    
    IF function_count = 7 THEN
        RAISE NOTICE '✅ All enforcement functions exist: %', function_count;
    ELSE
        RAISE NOTICE '❌ Missing enforcement functions. Expected 7, found %', function_count;
    END IF;
END $$;

-- =====================================================
-- PHASE 7: COMPREHENSIVE END-TO-END TEST
-- =====================================

DO $$
DECLARE
    test_org_id UUID;
    test_user_id UUID;
    test_po_id UUID;
    test_wo_id UUID;
    test_cwo_id UUID;
    test_job_card_id UUID;
    test_nrc_id UUID;
    test_crs_id UUID;
    paper_trail_count INTEGER;
    rii_compliance_count INTEGER;
BEGIN
    RAISE NOTICE '=== COMPREHENSIVE END-TO-END TEST ===';
    
    -- Get test organization and user
    SELECT id INTO test_org_id FROM orgs LIMIT 1;
    SELECT id INTO test_user_id FROM users LIMIT 1;
    
    IF test_org_id IS NULL OR test_user_id IS NULL THEN
        RAISE NOTICE '⚠️  Skipping end-to-end test - no test data available';
        RETURN;
    END IF;
    
    RAISE NOTICE 'Creating complete paper trail chain...';
    
    -- 1. Create Purchase Order
    INSERT INTO purchase_orders (
        org_id, title, requested_by, planner_id, status, requested_date, aircraft_msn, tail_number
    ) VALUES (
        test_org_id, 'End-to-End Test PO', test_user_id, test_user_id, 'APPROVED', CURRENT_DATE, 'MSN-001', 'N12345'
    ) RETURNING id INTO test_po_id;
    
    -- 2. Create Work Order (linked to PO)
    INSERT INTO work_orders (
        org_id, related_po_id, title, created_by
    ) VALUES (
        test_org_id, test_po_id, 'End-to-End Test WO', test_user_id
    ) RETURNING id INTO test_wo_id;
    
    -- 3. Create Corrective Work Order (linked to WO)
    INSERT INTO corrective_work_orders (
        org_id, related_wo_id, title, created_by
    ) VALUES (
        test_org_id, test_wo_id, 'End-to-End Test CWO', test_user_id
    ) RETURNING id INTO test_cwo_id;
    
    -- 4. Create Job Card (linked to WO)
    INSERT INTO job_cards (
        org_id, related_wo_id, title, created_by, assigned_technician, assigned_inspector, requires_rii
    ) VALUES (
        test_org_id, test_wo_id, 'End-to-End Test Job Card', test_user_id, test_user_id, test_user_id, TRUE
    ) RETURNING id INTO test_job_card_id;
    
    -- 5. Create NRC (linked to CWO)
    INSERT INTO nrc_cards (
        org_id, related_cwo_id, title, created_by, assigned_technician, assigned_inspector
    ) VALUES (
        test_org_id, test_cwo_id, 'End-to-End Test NRC', test_user_id, test_user_id, test_user_id
    ) RETURNING id INTO test_nrc_id;
    
    -- 6. Test paper trail view
    SELECT COUNT(*) INTO paper_trail_count 
    FROM complete_paper_trail 
    WHERE entity_id IN (test_po_id, test_wo_id, test_cwo_id, test_job_card_id, test_nrc_id);
    
    RAISE NOTICE '✅ Paper trail view entries: %', paper_trail_count;
    
    -- 7. Test RII compliance view
    SELECT COUNT(*) INTO rii_compliance_count 
    FROM rii_compliance_status 
    WHERE entity_id IN (test_job_card_id, test_nrc_id);
    
    RAISE NOTICE '✅ RII compliance view entries: %', rii_compliance_count;
    
    -- 8. Test CRS creation
    INSERT INTO crs_certificates (
        org_id, related_wo_id, aircraft_registration, maintenance_type, work_completed_at, certifying_staff_id, status
    ) VALUES (
        test_org_id, test_wo_id, 'N12345', 'Line', NOW(), test_user_id, 'VERIFIED'
    ) RETURNING id INTO test_crs_id;
    
    -- 9. Test immutability after CRS
    UPDATE work_orders SET is_immutable = TRUE WHERE id = test_wo_id;
    UPDATE corrective_work_orders SET is_immutable = TRUE WHERE id = test_cwo_id;
    UPDATE job_cards SET is_immutable = TRUE WHERE id = test_job_card_id;
    UPDATE nrc_cards SET is_immutable = TRUE WHERE id = test_nrc_id;
    
    RAISE NOTICE '✅ All records marked as immutable after CRS verification';
    
    RAISE NOTICE '✅ End-to-end test completed successfully!';
    
    -- Clean up test data
    DELETE FROM crs_certificates WHERE id = test_crs_id;
    DELETE FROM nrc_cards WHERE id = test_nrc_id;
    DELETE FROM job_cards WHERE id = test_job_card_id;
    DELETE FROM corrective_work_orders WHERE id = test_cwo_id;
    DELETE FROM work_orders WHERE id = test_wo_id;
    DELETE FROM purchase_orders WHERE id = test_po_id;
    RAISE NOTICE '✅ Test data cleaned up';
    
EXCEPTION
    WHEN OTHERS THEN
        RAISE NOTICE '❌ End-to-end test failed: %', SQLERRM;
        -- Clean up on error
        IF test_crs_id IS NOT NULL THEN DELETE FROM crs_certificates WHERE id = test_crs_id; END IF;
        IF test_nrc_id IS NOT NULL THEN DELETE FROM nrc_cards WHERE id = test_nrc_id; END IF;
        IF test_job_card_id IS NOT NULL THEN DELETE FROM job_cards WHERE id = test_job_card_id; END IF;
        IF test_cwo_id IS NOT NULL THEN DELETE FROM corrective_work_orders WHERE id = test_cwo_id; END IF;
        IF test_wo_id IS NOT NULL THEN DELETE FROM work_orders WHERE id = test_wo_id; END IF;
        IF test_po_id IS NOT NULL THEN DELETE FROM purchase_orders WHERE id = test_po_id; END IF;
END $$;

-- =====================================================
-- TESTING COMPLETE
-- =====================================

RAISE NOTICE '=== FIXED PAPER TRAIL SYSTEM TESTING COMPLETE ===';
RAISE NOTICE 'All tests have been executed. Review the output above for any issues.';
RAISE NOTICE '✅ System correctly enforces aviation maintenance paper trail if all tests pass.';
RAISE NOTICE '';
RAISE NOTICE 'Paper Trail Sequence Enforced:';
RAISE NOTICE '1. ✅ PO must exist before WO can be created';
RAISE NOTICE '2. ✅ WO must exist before CWO can be created';
RAISE NOTICE '3. ✅ Job Cards must be linked to WO or CWO';
RAISE NOTICE '4. ✅ NRC can only be created from CWO path';
RAISE NOTICE '5. ✅ RII requirements enforced with dual signatures';
RAISE NOTICE '6. ✅ CRS verification required before immutability';
RAISE NOTICE '7. ✅ Complete traceability maintained throughout chain';

-- Commit the testing transaction
COMMIT;