// MediVault - HIPAA-compliant medical records system demo
import { HauntForgeApp, Plugin } from '@hauntforge/core';

// Audit Log Plugin
const AuditLogPlugin: Plugin = {
  name: 'audit-log',
  version: '1.0.0',
  install: async (app) => {
    app.events.on('record:accessed', async (data) => {
      const auditEntry = {
        timestamp: Date.now(),
        action: 'ACCESS',
        userId: data.userId,
        resourceId: data.recordId,
        resourceType: 'patient-record'
      };
      await app.storage.set(`audit:${Date.now()}`, auditEntry);
      app.logger.info('Audit log created', auditEntry);
    });

    app.events.on('record:modified', async (data) => {
      const auditEntry = {
        timestamp: Date.now(),
        action: 'MODIFY',
        userId: data.userId,
        resourceId: data.recordId,
        changes: data.changes
      };
      await app.storage.set(`audit:${Date.now()}`, auditEntry);
      app.logger.info('Audit log created', auditEntry);
    });

    app.logger.info('AuditLog plugin installed');
  }
};

// RBAC Plugin (Role-Based Access Control)
const RBACPlugin: Plugin = {
  name: 'rbac',
  version: '1.0.0',
  install: async (app) => {
    // Middleware to check permissions
    app.router.middleware(async (ctx, next) => {
      const userRole = ctx.data?.userRole || 'guest';
      const allowedRoles = ['doctor', 'nurse', 'admin'];
      
      if (!allowedRoles.includes(userRole)) {
        throw new Error(`Unauthorized: ${userRole} role cannot access medical records`);
      }
      
      return next();
    });

    app.logger.info('RBAC plugin installed');
  }
};

// Medical Records Plugin
const MedicalRecordsPlugin: Plugin = {
  name: 'medical-records',
  version: '1.0.0',
  install: async (app) => {
    // Create patient record
    app.router.route('/patients', async (ctx) => {
      const patient = {
        id: ctx.data.id,
        firstName: ctx.data.firstName,
        lastName: ctx.data.lastName,
        dateOfBirth: ctx.data.dateOfBirth,
        ssn: `***-**-${ctx.data.ssn.slice(-4)}`, // Encrypted/masked
        createdAt: Date.now()
      };
      
      await app.storage.set(`patient:${patient.id}`, patient);
      await app.events.emit('record:modified', {
        userId: ctx.data.userRole,
        recordId: patient.id,
        changes: 'Created new patient record'
      });
      
      return { success: true, patient };
    });

    // Get patient record
    app.router.route('/patients/:id', async (ctx) => {
      const patient = await app.storage.get(`patient:${ctx.params.id}`);
      
      if (!patient) {
        throw new Error(`Patient ${ctx.params.id} not found`);
      }
      
      await app.events.emit('record:accessed', {
        userId: ctx.data.userRole,
        recordId: ctx.params.id
      });
      
      return { success: true, patient };
    });

    app.logger.info('MedicalRecords plugin installed');
  }
};

// Create and start the medical records system
async function startMediVault() {
  const app = new HauntForgeApp({
    name: 'MediVault',
    type: 'medical-api'
  });

  // Install plugins
  await app.use(AuditLogPlugin);
  await app.use(RBACPlugin);
  await app.use(MedicalRecordsPlugin);

  // Start the app
  await app.start();

  console.log('\n🏥 MediVault Medical Records System Running!\n');
  console.log('=== Demo Simulation ===\n');

  // Simulate medical records operations
  await simulateMedicalOperations(app);

  // Graceful shutdown
  setTimeout(async () => {
    console.log('\n=== Shutting down system ===');
    await app.stop();
    console.log('✅ System stopped gracefully');
  }, 3000);
}

async function simulateMedicalOperations(app: HauntForgeApp) {
  try {
    // Create a patient record (as doctor)
    console.log('📝 Creating patient record...');
    const createResult = await app.router.resolve('/patients', {
      id: 'P001',
      firstName: 'John',
      lastName: 'Doe',
      dateOfBirth: '1980-05-15',
      ssn: '123-45-6789',
      userRole: 'doctor'
    });
    console.log('✅ Patient created:', createResult.patient);

    await sleep(500);

    // Access patient record (as nurse)
    console.log('\n🔍 Accessing patient record...');
    const accessResult = await app.router.resolve('/patients/P001', {
      userRole: 'nurse'
    });
    console.log('✅ Patient retrieved:', accessResult.patient);

    await sleep(500);

    // Try unauthorized access (should fail)
    console.log('\n🚫 Attempting unauthorized access...');
    try {
      await app.router.resolve('/patients/P001', {
        userRole: 'guest'
      });
    } catch (error) {
      console.log('❌ Access denied:', (error as Error).message);
    }

    await sleep(500);

    // Query audit logs
    console.log('\n📋 Audit Trail:');
    const auditLogs = await app.storage.query({});
    auditLogs.forEach((log: any, index: number) => {
      console.log(`  ${index + 1}. [${log.action}] User: ${log.userId}, Resource: ${log.resourceId}`);
    });

  } catch (error) {
    console.error('Error:', error);
  }
}

function sleep(ms: number) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// Start the system
startMediVault().catch(console.error);
