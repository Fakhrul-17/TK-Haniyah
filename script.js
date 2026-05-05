// Multi-step form functionality
const form = document.getElementById('registrationForm');
const steps = document.querySelectorAll('.form-step');
const prevBtn = document.getElementById('prevBtn');
const nextBtn = document.getElementById('nextBtn');
const submitBtn = document.getElementById('submitBtn');
const progress = document.getElementById('progress');
let currentStep = 1;
let formData = {};

// Save draft to localStorage
function saveDraft() {
    const formInputs = form.querySelectorAll('input, select, textarea');
    formInputs.forEach(input => {
        if (input.name) {
            formData[input.name] = input.value;
        }
    });
    localStorage.setItem('tkDraft', JSON.stringify(formData));
}

// Load draft from localStorage
function loadDraft() {
    const draft = localStorage.getItem('tkDraft');
    if (draft) {
        formData = JSON.parse(draft);
        Object.keys(formData).forEach(key => {
            const input = document.querySelector(`[name="${key}"]`);
            if (input) input.value = formData[key];
        });
    }
}

// Update progress bar
function updateProgress() {
    const progressPercent = (currentStep / 3) * 100;
    progress.style.width = progressPercent + '%';
}

// Show specific step
function showStep(step) {
    steps.forEach((s, index) => {
        s.classList.toggle('active', index + 1 === step);
    });
    
    prevBtn.style.display = step === 1 ? 'none' : 'block';
    nextBtn.style.display = step === 3 ? 'none' : 'block';
    submitBtn.style.display = step === 3 ? 'block' : 'none';
    
    updateProgress();
}

// Next step validation
function validateCurrentStep() {
    const currentStepEl = document.querySelector('.form-step.active');
    const requiredInputs = currentStepEl.querySelectorAll('[required]');
    let isValid = true;

    requiredInputs.forEach(input => {
        if (!input.value.trim()) {
            input.style.borderColor = '#e74c3c';
            isValid = false;
            input.focus();
        } else {
            input.style.borderColor = '#3498db';
        }
    });

    // Age validation for child (skip if no date)
    if (currentStep === 1) {
        const ttlValue = document.getElementById('ttlAnak').value;
        if (ttlValue) {
            const ttl = new Date(ttlValue);
            const today = new Date();
            let age = today.getFullYear() - ttl.getFullYear();
            const m = today.getMonth() - ttl.getMonth();
            if (m < 0 || (m === 0 && today.getDate() < ttl.getDate())) {
                age--;
            }
            if (age > 6 || age < 3) {
                alert('Usia anak harus antara 3-6 tahun untuk TK');
                return false;
            }
        }
    }

    // Phone validation (made more flexible)
    if (currentStep === 3) {
        const phone = document.getElementById('noHp').value.replace(/[^0-9]/g, '');
        if (phone.length < 10 || !phone.startsWith('08')) {
            alert('Format nomor HP tidak valid. Minimal 10 digit, mulai 08xxx (contoh: 0812345678)');
            document.getElementById('noHp').focus();
            return false;
        }
    }

    return isValid;
}

// Event listeners
nextBtn.addEventListener('click', () => {
    if (validateCurrentStep()) {
        saveDraft();
        currentStep++;
        showStep(currentStep);
    }
});

prevBtn.addEventListener('click', () => {
    currentStep--;
    showStep(currentStep);
    loadDraft();
});

form.addEventListener('submit', (e) => {
    e.preventDefault();
    saveDraft();
    
// Save to "database" (localStorage)
    const submission = { ...formData, timestamp: new Date().toISOString(), status: 'new' };
    let submissions = JSON.parse(localStorage.getItem('tkSubmissions') || '[]');
    submissions.unshift(submission); // Add to top
    localStorage.setItem('tkSubmissions', JSON.stringify(submissions.slice(0, 1000))); // Limit 1000 records
    
    // Show success
    setTimeout(() => {
        document.getElementById('modalNama').textContent = formData.namaAnak;
        document.getElementById('successModal').classList.add('active');
        
        // Clear draft
        localStorage.removeItem('tkDraft');
        
        // Simple confetti
        confetti();
    }, 1000);
});

// Modal controls
document.getElementById('closeModal').addEventListener('click', () => {
    document.getElementById('successModal').classList.remove('active');
});

document.getElementById('printBtn').addEventListener('click', () => {
    const printContent = `
        <h2>Pendaftaran TK Ceria Masa Depan</h2>
        <p><strong>Nama Anak:</strong> ${formData.namaAnak}</p>
        <p><strong>Jenjang:</strong> ${formData.jenjang}</p>
        <p><strong>Orang Tua:</strong> ${formData.namaOrtu}</p>
        <p><strong>HP:</strong> ${formData.noHp}</p>
        <p><strong>Tanggal:</strong> ${new Date().toLocaleDateString('id-ID')}</p>
    `;
    const printWin = window.open('', '_blank');
    printWin.document.write(`
        <html><head><title>Bukti Pendaftaran</title>
        <style>body{font-family:Arial;padding:20px;} h2{color:#2c3e50;}</style></head>
        <body>${printContent}</body></html>
    `);
    printWin.document.close();
    printWin.print();
});

// Load draft on page load
loadDraft();
showStep(1);

// Confetti function (simple canvas)
function confetti() {
    // Create simple confetti effect
    for (let i = 0; i < 50; i++) {
        const conf = document.createElement('div');
        conf.style.position = 'fixed';
        conf.style.left = Math.random() * 100 + 'vw';
        conf.style.top = '-10px';
        conf.style.width = '10px';
        conf.style.height = '10px';
        conf.style.background = ['#ff6b6b', '#4ecdc4', '#45b7d1', '#f9ca24', '#f0932b'][Math.floor(Math.random() * 5)];
        conf.style.borderRadius = '50%';
        conf.style.pointerEvents = 'none';
        conf.style.zIndex = '9999';
        conf.style.animation = 'confetti-fall 3s linear forwards';
        document.body.appendChild(conf);
        
        setTimeout(() => conf.remove(), 3000);
    }
}

// Add CSS for confetti animation
const style = document.createElement('style');
style.textContent = `
    @keyframes confetti-fall {
        to {
            transform: translateY(100vh) rotate(720deg);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);
