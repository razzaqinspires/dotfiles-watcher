const commitList = document.getElementById('commit-list');
const statusEl = document.getElementById('status');
const lastUpdatedEl = document.getElementById('last-updated');

async function fetchCommits() {
  try {
    statusEl.textContent = 'Menghubungkan...';
    statusEl.classList.remove('error');

    const response = await fetch('/api/commits');
    if (!response.ok) throw new Error('Gagal mengambil data');
    
    const commits = await response.json();
    statusEl.textContent = '● LIVE — Memantau 24/7';
    
    if (!commits || commits.length === 0) {
      commitList.innerHTML = '<div class="loading">Belum ada riwayat commit.</div>';
      return;
    }

    commitList.innerHTML = commits.map(commit => `
      <a href="${commit.url}" target="_blank" class="commit-card">
        <div class="commit-message">${commit.message}</div>
        <div class="commit-meta">
          <span>👤 ${commit.author}</span>
          <span class="commit-sha">#${commit.sha}</span>
          <span>🕒 ${new Date(commit.date).toLocaleString('id-ID')}</span>
        </div>
      </a>
    `).join('');

    lastUpdatedEl.textContent = new Date().toLocaleTimeString('id-ID');
  } catch (error) {
    statusEl.textContent = '○ OFFLINE — Gagal terhubung';
    statusEl.classList.add('error');
  }
}

// Jalankan pertama kali
fetchCommits();

// Auto-refresh setiap 30 detik (24/7)
setInterval(fetchCommits, 30000);
