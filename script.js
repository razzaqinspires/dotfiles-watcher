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

    // Ganti bagian dalam .map(commit => ...) dengan ini:
    commitList.innerHTML = data.map(commit => {
      // Logika waktu relatif
      const date = new Date(commit.date);
      const now = new Date();
      const diffMins = Math.round((now - date) / 60000);
      let timeStr = date.toLocaleString('id-ID');
      if (diffMins < 1) timeStr = "Baru saja";
      else if (diffMins < 60) timeStr = `${diffMins} menit lalu`;
      else if (diffMins < 1440) timeStr = `${Math.round(diffMins/60)} jam lalu`;
      else timeStr = `${Math.round(diffMins/1440)} hari lalu`;

      return `
      <a href="${commit.url}" target="_blank" class="commit-card">
        <div class="commit-message">${commit.message}</div>
        <div class="commit-meta">
          <span>👤 ${commit.author}</span>
          <span class="commit-sha">#${commit.sha}</span>
          <span>🕒 ${timeStr}</span>
        </div>
      </a>
    `}).join('');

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

// Tambahkan di paling bawah file:
document.getElementById('refresh-btn').addEventListener('clic>
    fetchCommits();
    document.getElementById('refresh-btn').textContent = '⏳ >
    setTimeout(() => document.getElementById('refresh-btn').t>
});
