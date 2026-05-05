// Admin JS - Edit & Delete + Status Update
let submissions = [];

function loadData() {
    const data = localStorage.getItem('tkApplications') || localStorage.getItem('tkSubmissions') || '[]';
    submissions = JSON.parse(data);
    updateStats();
    renderTable();
}

function updateStats() {
    document.getElementById('totalSubs').textContent = submissions.length;
    const today = new Date().toDateString();
    const todaySubs = submissions.filter(s => new Date(s.timestamp || s.date).toDateString() === today).length;
    document.getElementById('todaySubs').textContent = todaySubs;
    
    const tkA = submissions.filter(s => (s.jenjang || '').includes('TK A')).length;
    document.getElementById('tkA').textContent = tkA;
    document.getElementById('tkB').textContent = submissions.length - tkA;
}

function renderTable() {
    const tbody = document.getElementById('tableBody');
    if (submissions.length === 0) {
        tbody.innerHTML = '<tr><td colspan="10" class="empty">Belum ada pendaftaran. Submit form dulu!</td></tr>';
        return;
    }
    
    tbody.innerHTML = submissions.map((sub, index) => {
        const statusClass = sub.status === 'approved' ? 'approved' : sub.status === 'rejected' ? 'rejected' : 'pending';
        return `
            <tr>
                <td class="font-bold">${index + 1}</td>
                <td class="font-mono text-blue-600">${sub.regNumber || sub.regNum || 'N/A'}</td>
                <td class="font-semibold">${sub.nama_anak || sub.namaAnak || 'N/A'}</td>
                <td class="badge ${sub.jenjang?.includes('A') ? 'bg-blue-100 text-blue-800' : 'bg-green-100 text-green-800'}">${sub.jenjang || 'N/A'}</td>
                <td>${sub.nama_ayah || sub.namaOrtu || 'N/A'}</td>
                <td><a href="https://wa.me/${sub.no_hp || sub.noHp || sub.phone}" class="text-green-600 hover:underline" target="_blank">${sub.no_hp || sub.noHp || sub.phone}</a></td>
                <td class="text-sm">${sub.alamat ? sub.alamat.substring(0, 30) + '...' : 'N/A'}</td>
                <td>${new Date(sub.timestamp || sub.date).toLocaleDateString('id-ID')}</td>
                <td>
                    <select class="status-select w-full p-1 border rounded text-sm bg-white" onchange="updateStatus(${index}, this.value)">
                        <option value="pending" ${sub.status === 'pending' ? 'selected' : ''}>⏳ Pending</option>
                        <option value="approved" ${sub.status === 'approved' ? 'selected' : ''}>✅ Diterima</option>
                        <option value="rejected" ${sub.status === 'rejected' ? 'selected' : ''}>❌ Ditolak</option>
                    </select>
                </td>
                <td class="space-x-1">
                    <button onclick="editEntry(${index})" title="Edit" class="bg-blue-500 hover:bg-blue-600 text-white p-2 rounded text-sm">✏️</button>
                    <button onclick="deleteEntry(${index})" title="Hapus" class="bg-red-500 hover:bg-red-600 text-white p-2 rounded text-sm">🗑️</button>
                </td>
            </tr>
        `;
    }).join('');
}

function updateStatus(index, status) {
    submissions[index].status = status;
    saveData();
    renderTable();
    showNotification(`Status #${index+1} diupdate ke ${status === 'approved' ? 'Diterima' : status === 'rejected' ? 'Ditolak' : 'Pending'}`);
}

function editEntry(index) {
    const sub = submissions[index];
    const newStatus = prompt('Edit status baru:', sub.status || 'pending');
    const newNotes = prompt('Catatan admin:', sub.notes || '');
    if (newStatus !== null) {
        sub.status = newStatus;
        sub.notes = newNotes;
        sub.adminUpdated = new Date().toISOString();
        saveData();
        renderTable();
        showNotification('Entry #'+ (index+1) + ' berhasil diedit');
    }
}

function deleteEntry(index) {
    if (confirm(`Hapus pendaftaran #${index+1} (${submissions[index].nama_anak || submissions[index].namaAnak})?`)) {
        submissions.splice(index, 1);
        saveData();
        renderTable();
        showNotification('Entry berhasil dihapus');
    }
}

function saveData() {
    localStorage.setItem('tkApplications', JSON.stringify(submissions));
}

function exportData() {
    if (submissions.length === 0) return alert('Tidak ada data');
    
    let csv = 'No,Reg Number,Nama Anak,Jenjang,Nama Ayah,HP,Alamat,Tanggal,Status,Notes\n';
    submissions.forEach((sub, i) => {
        csv += `"${i+1}","${sub.regNumber || ''}","${sub.nama_anak || sub.namaAnak || ''}","${sub.jenjang || ''}","${sub.nama_ayah || sub.namaOrtu || ''}","${sub.no_hp || sub.noHp || ''}","${(sub.alamat || '').replace(/"/g,'""')}","${new Date(sub.timestamp || sub.date).toLocaleDateString('id-ID')}","${sub.status || 'pending'}","${sub.notes || ''}"\n`;
    });
    
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `tk-pendaftaran-${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
}

function showNotification(msg) {
    const notif = document.createElement('div');
    notif.className = 'fixed top-4 right-4 bg-green-500 text-white px-6 py-4 rounded-xl shadow-2xl z-50 animate-pulse';
    notif.textContent = msg;
    document.body.appendChild(notif);
    setTimeout(() => notif.remove(), 4000);
}

// Load on start
loadData();
setInterval(loadData, 30000); // Auto refresh every 30s

