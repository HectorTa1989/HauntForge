// MediVault - Interactive Medical Records Demo
let medicalState = {
    currentRole: 'doctor',
    patients: [],
    auditLog: [],
    nextPatientId: 1
};

function startMedicalDemo() {
    const container = document.getElementById('medical-container');
    container.classList.remove('hidden');
    
    // Initialize with sample data
    medicalState.patients = [
        {
            id: 'P001',
            firstName: 'John',
            lastName: 'Doe',
            dateOfBirth: '1980-05-15',
            ssn: '***-**-6789',
            diagnosis: 'Hypertension',
            lastVisit: '2024-11-15'
        },
        {
            id: 'P002',
            firstName: 'Jane',
            lastName: 'Smith',
            dateOfBirth: '1992-08-22',
            ssn: '***-**-4321',
            diagnosis: 'Diabetes Type 2',
            lastVisit: '2024-11-20'
        }
    ];
    
    medicalState.auditLog = [
        {
            timestamp: new Date().toISOString(),
            action: 'SYSTEM_START',
            user: 'system',
            resource: 'MediVault',
            details: 'System initialized'
        }
    ];
    
    renderPatients();
    renderAuditLog();
    addAuditEntry('SYSTEM_START', 'system', 'MediVault', 'Demo started');
}

function switchRole() {
    const select = document.getElementById('role-select');
    medicalState.currentRole = select.value;
    
    const roleNames = {
        'doctor': '👨‍⚕️ Doctor',
        'nurse': '👩‍⚕️ Nurse',
        'guest': '👤 Guest'
    };
    
    showNotification(`Switched to ${roleNames[medicalState.currentRole]}`, 'info');
    addAuditEntry('ROLE_SWITCH', medicalState.currentRole, 'System', `Switched to ${medicalState.currentRole} role`);
}

function createPatient() {
    if (medicalState.currentRole !== 'doctor') {
        showNotification('❌ Access Denied: Only doctors can create patient records', 'error');
        addAuditEntry('ACCESS_DENIED', medicalState.currentRole, 'Patient', 'Attempted to create patient');
        return;
    }
    
    const firstNames = ['Michael', 'Sarah', 'David', 'Emily', 'James'];
    const lastNames = ['Johnson', 'Williams', 'Brown', 'Jones', 'Garcia'];
    const diagnoses = ['Flu', 'Migraine', 'Allergies', 'Back Pain', 'Anxiety'];
    
    const patient = {
        id: `P${String(medicalState.nextPatientId++).padStart(3, '0')}`,
        firstName: firstNames[Math.floor(Math.random() * firstNames.length)],
        lastName: lastNames[Math.floor(Math.random() * lastNames.length)],
        dateOfBirth: `19${60 + Math.floor(Math.random() * 40)}-${String(Math.floor(Math.random() * 12) + 1).padStart(2, '0')}-${String(Math.floor(Math.random() * 28) + 1).padStart(2, '0')}`,
        ssn: `***-**-${Math.floor(1000 + Math.random() * 9000)}`,
        diagnosis: diagnoses[Math.floor(Math.random() * diagnoses.length)],
        lastVisit: new Date().toISOString().split('T')[0]
    };
    
    medicalState.patients.push(patient);
    renderPatients();
    
    showNotification(`✅ Created patient record: ${patient.firstName} ${patient.lastName}`, 'success');
    addAuditEntry('CREATE', 'doctor', patient.id, `Created patient ${patient.firstName} ${patient.lastName}`);
}

function viewPatient() {
    if (medicalState.currentRole === 'guest') {
        showNotification('❌ Access Denied: Guests cannot view patient records', 'error');
        addAuditEntry('ACCESS_DENIED', 'guest', 'Patient', 'Attempted to view patient');
        return;
    }
    
    if (medicalState.patients.length === 0) {
        showNotification('ℹ️ No patients to view', 'info');
        return;
    }
    
    const patient = medicalState.patients[Math.floor(Math.random() * medicalState.patients.length)];
    
    showNotification(`👁️ Viewing: ${patient.firstName} ${patient.lastName} (${patient.id})`, 'success');
    addAuditEntry('VIEW', medicalState.currentRole, patient.id, `Viewed patient ${patient.firstName} ${patient.lastName}`);
    
    // Highlight the patient
    highlightPatient(patient.id);
}

function updatePatient() {
    if (medicalState.currentRole !== 'doctor') {
        showNotification('❌ Access Denied: Only doctors can update patient records', 'error');
        addAuditEntry('ACCESS_DENIED', medicalState.currentRole, 'Patient', 'Attempted to update patient');
        return;
    }
    
    if (medicalState.patients.length === 0) {
        showNotification('ℹ️ No patients to update', 'info');
        return;
    }
    
    const patient = medicalState.patients[Math.floor(Math.random() * medicalState.patients.length)];
    const oldDiagnosis = patient.diagnosis;
    const diagnoses = ['Flu', 'Migraine', 'Allergies', 'Back Pain', 'Anxiety', 'Hypertension'];
    patient.diagnosis = diagnoses[Math.floor(Math.random() * diagnoses.length)];
    patient.lastVisit = new Date().toISOString().split('T')[0];
    
    renderPatients();
    
    showNotification(`✏️ Updated ${patient.firstName} ${patient.lastName}: ${oldDiagnosis} → ${patient.diagnosis}`, 'success');
    addAuditEntry('UPDATE', 'doctor', patient.id, `Updated diagnosis from ${oldDiagnosis} to ${patient.diagnosis}`);
}

function viewAuditLog() {
    showNotification(`📋 Viewing audit log (${medicalState.auditLog.length} entries)`, 'info');
    
    // Scroll audit panel into view
    const auditPanel = document.querySelector('.audit-panel');
    auditPanel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function renderPatients() {
    const list = document.getElementById('patients-list');
    list.innerHTML = '';
    
    if (medicalState.patients.length === 0) {
        list.innerHTML = '<div class="empty-state">No patients yet. Create one!</div>';
        return;
    }
    
    medicalState.patients.forEach(patient => {
        const card = document.createElement('div');
        card.className = 'patient-card';
        card.id = `patient-${patient.id}`;
        card.innerHTML = `
            <div class="patient-header">
                <span class="patient-id">${patient.id}</span>
                <span class="patient-name">${patient.firstName} ${patient.lastName}</span>
            </div>
            <div class="patient-details">
                <div class="detail-row">
                    <span class="label">DOB:</span>
                    <span>${patient.dateOfBirth}</span>
                </div>
                <div class="detail-row">
                    <span class="label">SSN:</span>
                    <span class="encrypted">${patient.ssn}</span>
                </div>
                <div class="detail-row">
                    <span class="label">Diagnosis:</span>
                    <span>${patient.diagnosis}</span>
                </div>
                <div class="detail-row">
                    <span class="label">Last Visit:</span>
                    <span>${patient.lastVisit}</span>
                </div>
            </div>
        `;
        list.appendChild(card);
    });
}

function renderAuditLog() {
    const list = document.getElementById('audit-list');
    list.innerHTML = '';
    
    // Show last 10 entries
    const recentEntries = medicalState.auditLog.slice(-10).reverse();
    
    recentEntries.forEach(entry => {
        const item = document.createElement('div');
        item.className = `audit-entry audit-${entry.action.toLowerCase()}`;
        
        const time = new Date(entry.timestamp).toLocaleTimeString();
        
        item.innerHTML = `
            <div class="audit-time">${time}</div>
            <div class="audit-action">${entry.action}</div>
            <div class="audit-user">${entry.user}</div>
            <div class="audit-details">${entry.details}</div>
        `;
        list.appendChild(item);
    });
}

function addAuditEntry(action, user, resource, details) {
    const entry = {
        timestamp: new Date().toISOString(),
        action,
        user,
        resource,
        details
    };
    
    medicalState.auditLog.push(entry);
    renderAuditLog();
}

function showNotification(message, type) {
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.textContent = message;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.classList.add('show');
    }, 10);
    
    setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

function highlightPatient(patientId) {
    // Remove previous highlights
    document.querySelectorAll('.patient-card').forEach(card => {
        card.classList.remove('highlighted');
    });
    
    // Add highlight
    const card = document.getElementById(`patient-${patientId}`);
    if (card) {
        card.classList.add('highlighted');
        card.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        
        setTimeout(() => {
            card.classList.remove('highlighted');
        }, 2000);
    }
}
