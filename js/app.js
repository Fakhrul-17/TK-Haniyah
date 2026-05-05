// Fix upload click + form handler for tk-registration
document.addEventListener('DOMContentLoaded', function() {
    const form = document.getElementById('pendaftaranForm');
    
    // File upload click fix
    document.querySelectorAll('.file-upload').forEach(uploadArea => {
        const input = uploadArea.querySelector('input[type="file"]');
        uploadArea.addEventListener('click', () => input.click());
        
        input.addEventListener('change', function() {
            handleFileUpload(this);
        });
    });
    
    // File validation handler
    window.handleFileUpload = function(input) {
        const file = input.files[0];
        const statusId = input.name + '-status';
        const statusEl = document.getElementById(statusId);
        const uploadArea = input.closest('.file-upload');
        
        if (file) {
            // Size check (2MB)
            if (file.size > 2 * 1024 * 1024) {
                statusEl.textContent = '❌ File terlalu besar! Max 2MB';
                statusEl.className = 'text-red-500 font-semibold';
                uploadArea.classList.add('border-red-400', 'bg-red-50');
                input.value = '';
                return false;
            }
            
            // Type check
            const allowedTypes = input.accept.split(',').map(t => t.trim());
            if (!allowedTypes.some(type => file.type === type || file.name.toLowerCase().match(/\.(jpg|jpeg|png|pdf)$/))) {
                statusEl.textContent = '❌ Format salah! Hanya JPG, PNG, PDF';
                statusEl.className = 'text-red-500 font-semibold';
                uploadArea.classList.add('border-red-400', 'bg-red-50');
                input.value = '';
                return false;
            }
            
            // Success
            statusEl.textContent = `✅ ${file.name} OK (${(file.size/1024).toFixed(0)} KB)`;
            statusEl.className = 'text-green-500 font-semibold';
            uploadArea.classList.remove('border-red-400', 'bg-red-50');
            uploadArea.classList.add('border-green-400', 'bg-green-50');
            uploadArea.querySelector('h5').textContent = file.name.substring(0, 20) + (file.name.length > 20 ? '...' : '');
        }
        return true;
    };
    
    // Form submit
    form.addEventListener('submit', function(e) {
        e.preventDefault();
        
        // Check all files
        const fileInputs = form.querySelectorAll('input[type="file"][required]');
        let allFilesOK = true;
        fileInputs.forEach(input => {
            if (!input.files[0]) {
                alert('Semua berkas wajib diupload!');
                input.closest('.file-upload').scrollIntoView({ behavior: 'smooth' });
                allFilesOK = false;
            }
        });
        
        if (!allFilesOK) return;
        
        // Generate unique reg number
        const now = new Date();
        const regNum = `TK-${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}-${Math.floor(100 + Math.random() * 900)}`;
        
        // Collect data
        const formData = new FormData(form);
        const appData = {
            regNumber: regNum,
            timestamp: now.toISOString(),
            status: 'pending',
            ...Object.fromEntries(formData)
        };
        
        // Save to DB
        let apps = JSON.parse(localStorage.getItem('tkApplications') || '[]');
        apps.unshift(appData);
        localStorage.setItem('tkApplications', JSON.stringify(apps.slice(0, 1000)));
        
        // Go to print
        sessionStorage.setItem('printData', JSON.stringify(appData));
        window.location.href = 'print.html?reg=' + regNum;
        
        // Success feedback
        document.querySelector('button[type="submit"]').innerHTML = '✅ Pendaftaran Berhasil Disimpan!';
        document.querySelector('button[type="submit"]').classList.add('bg-green-500');
    });
    
    // Clear validation on input
    form.addEventListener('input', function(e) {
        e.target.classList.remove('ring-red-500');
    });
    
    // File drag & drop (bonus)
    document.querySelectorAll('.file-upload').forEach(area => {
        ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
            area.addEventListener(eventName, preventDefaults, false);
        });
        ['dragenter', 'dragover'].forEach(eventName => {
            area.addEventListener(eventName, highlight, false);
        });
        ['dragleave', 'drop'].forEach(eventName => {
            area.addEventListener(eventName, unhighlight, false);
        });
        area.addEventListener('drop', handleDrop, false);
    });
    
    function preventDefaults(e) {
        e.preventDefault();
        e.stopPropagation();
    }
    
    function highlight(e) {
        e.currentTarget.classList.add('bg-blue-50', 'border-blue-400');
    }
    
    function unhighlight(e) {
        e.currentTarget.classList.remove('bg-blue-50', 'border-blue-400');
    }
    
    function handleDrop(e) {
        const input = e.currentTarget.querySelector('input[type="file"]');
        const dt = e.dataTransfer;
        const files = dt.files;
        input.files = files;
        handleFileUpload(input);
    }
});

