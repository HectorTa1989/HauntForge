// Manual verification script for Storage implementation
// Run with: node --experimental-vm-modules packages/core/src/verify-storage.js
// (after building with: npm run build:core)

import { Storage, MemoryAdapter } from './storage.js';

async function verifyStorage() {
  console.log('🧪 Verifying Storage Implementation\n');

  const storage = new Storage(new MemoryAdapter());
  let testsPassed = 0;
  let testsFailed = 0;

  // Test 1: Storage round-trip (Property 15)
  console.log('Test 1: Storage round-trip');
  try {
    await storage.set('key1', 'value1');
    const retrieved = await storage.get('key1');
    if (retrieved === 'value1') {
      console.log('✅ PASS: Round-trip works for simple string');
      testsPassed++;
    } else {
      console.log('❌ FAIL: Expected "value1", got', retrieved);
      testsFailed++;
    }

    // Test with complex object
    const complexObj = { name: 'John', age: 30, tags: ['admin', 'user'] };
    await storage.set('key2', complexObj);
    const retrievedObj = await storage.get('key2');
    if (JSON.stringify(retrievedObj) === JSON.stringify(complexObj)) {
      console.log('✅ PASS: Round-trip works for complex object');
      testsPassed++;
    } else {
      console.log('❌ FAIL: Object mismatch');
      testsFailed++;
    }
  } catch (error) {
    console.log('❌ FAIL: Error in round-trip test:', error);
    testsFailed++;
  }

  // Test 2: Delete removes data (Property 16)
  console.log('\nTest 2: Delete removes data');
  try {
    await storage.set('deleteMe', 'temporary');
    const beforeDelete = await storage.get('deleteMe');
    if (beforeDelete === 'temporary') {
      console.log('✅ PASS: Value exists before delete');
      testsPassed++;
    }

    await storage.delete('deleteMe');
    const afterDelete = await storage.get('deleteMe');
    if (afterDelete === undefined) {
      console.log('✅ PASS: Value removed after delete');
      testsPassed++;
    } else {
      console.log('❌ FAIL: Value still exists after delete:', afterDelete);
      testsFailed++;
    }
  } catch (error) {
    console.log('❌ FAIL: Error in delete test:', error);
    testsFailed++;
  }

  // Test 3: Query returns matching records (Property 17)
  console.log('\nTest 3: Query returns matching records');
  try {
    // Store multiple records
    await storage.set('user1', { id: 'user1', type: 'admin', age: 25 });
    await storage.set('user2', { id: 'user2', type: 'user', age: 30 });
    await storage.set('user3', { id: 'user3', type: 'admin', age: 35 });
    await storage.set('user4', { id: 'user4', type: 'guest', age: 20 });

    // Query for admins
    const admins = await storage.query({ type: 'admin' });
    if (admins.length === 2) {
      console.log('✅ PASS: Query returns correct count (2 admins)');
      testsPassed++;
    } else {
      console.log('❌ FAIL: Expected 2 admins, got', admins.length);
      testsFailed++;
    }

    // Verify all results match filter
    const allAdmins = admins.every(r => r.type === 'admin');
    if (allAdmins) {
      console.log('✅ PASS: All results match filter criteria');
      testsPassed++;
    } else {
      console.log('❌ FAIL: Some results do not match filter');
      testsFailed++;
    }

    // Query with multiple criteria
    const youngAdmins = await storage.query({ type: 'admin', age: 25 });
    if (youngAdmins.length === 1 && youngAdmins[0].id === 'user1') {
      console.log('✅ PASS: Multi-criteria query works');
      testsPassed++;
    } else {
      console.log('❌ FAIL: Multi-criteria query failed');
      testsFailed++;
    }

    // Query with no matches
    const noMatch = await storage.query({ type: 'superadmin' });
    if (noMatch.length === 0) {
      console.log('✅ PASS: Query with no matches returns empty array');
      testsPassed++;
    } else {
      console.log('❌ FAIL: Expected empty array, got', noMatch.length, 'results');
      testsFailed++;
    }
  } catch (error) {
    console.log('❌ FAIL: Error in query test:', error);
    testsFailed++;
  }

  // Test 4: Storage wrapper delegates to adapter
  console.log('\nTest 4: Storage wrapper functionality');
  try {
    const adapter = new MemoryAdapter();
    const wrappedStorage = new Storage(adapter);
    
    await wrappedStorage.set('wrapped', 'value');
    const retrieved = await wrappedStorage.get('wrapped');
    
    if (retrieved === 'value') {
      console.log('✅ PASS: Storage wrapper delegates correctly');
      testsPassed++;
    } else {
      console.log('❌ FAIL: Wrapper delegation failed');
      testsFailed++;
    }
  } catch (error) {
    console.log('❌ FAIL: Error in wrapper test:', error);
    testsFailed++;
  }

  // Test 5: Close clears data
  console.log('\nTest 5: Close functionality');
  try {
    const tempStorage = new Storage(new MemoryAdapter());
    await tempStorage.set('temp', 'data');
    await tempStorage.close();
    
    // After close, data should be cleared
    const afterClose = await tempStorage.get('temp');
    if (afterClose === undefined) {
      console.log('✅ PASS: Close clears storage data');
      testsPassed++;
    } else {
      console.log('❌ FAIL: Data still exists after close');
      testsFailed++;
    }
  } catch (error) {
    console.log('❌ FAIL: Error in close test:', error);
    testsFailed++;
  }

  // Summary
  console.log('\n' + '='.repeat(50));
  console.log(`Tests Passed: ${testsPassed}`);
  console.log(`Tests Failed: ${testsFailed}`);
  console.log('='.repeat(50));

  if (testsFailed === 0) {
    console.log('\n✅ All Storage tests passed!');
    console.log('\n📋 Requirements Validated:');
    console.log('  ✅ 5.1 - Storage get/set operations');
    console.log('  ✅ 5.2 - Storage set persists data');
    console.log('  ✅ 5.3 - Storage delete removes data');
    console.log('  ✅ 5.4 - Storage query filters records');
    console.log('\n🎯 Properties Verified:');
    console.log('  ✅ Property 15: Storage round-trip');
    console.log('  ✅ Property 16: Delete removes data');
    console.log('  ✅ Property 17: Query returns matching records');
  } else {
    console.log('\n❌ Some tests failed. Please review the implementation.');
    process.exit(1);
  }

  await storage.close();
}

verifyStorage().catch(console.error);
