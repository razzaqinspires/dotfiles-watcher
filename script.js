const commitList = document.getElementById('commit-list');
const statusEl = document.getElementById('status');
const lastUpdatedEl = document.getElementById('last-updated');
const searchInput = document.getElementById('search-input');
const pauseBtn = document.getElementById('pause-btn');

let allCommits = []; // Menyimpan data asli
let isPaused = false; // Status Jeda

// Fungsi mendeteksi tag dari pesan commit
function getTag(message) {
  const msg = message.toLowerCase();
  if (msg.startsWith('sync')) return '<span class="commit-tag tag-sync">Sync</span>';
  if (msg.startsWith('feat')) return '<span class="commit-tag tag-feat">Feat</span>';
  if (msg.startsWith('fix')) return '<span class="commit-tag tag-fix">Fix</span>';
  if (msg.startsWith('init')) return '<span class="commit-tag tag-init">Init</span>';
  return '';
}

// Fungsi menghitung waktu relatif
function timeAgo(dateStr) {
  const diffMins = Math.floor((new Date() - new Date(dateStr)) / 60000);
  if (diffMins < 1) return "Baru saja";
  if (diffMins < 60) return `${diffMins} mnt lalu`;
  if (diffMins < 1440) return `${Math.floor(diffMins/60)} jam lalu`;
  return `${Math.floor(diffMins/1440)} hari lalu`;
}

// Fungsi Render HTML
function renderCommits(data) {
  if (!data || data.length === 0) {
    commitList.innerHTML = '<div class="loading">Tidak ada commit yang cocok.</div>';
    return;
  }

  commitList.innerHTML = data.map(commit => `
    <a href="${commit.url}" target="_blank" class="commit-card">
      <div class="commit-message">
        ${getTag(commit.message)} ${commit.message}
      </div>
      <div class="commit-meta">
        <span>👤 ${commit.author}</span>
        <span class="commit-sha">#${commit.sha}</span>
        <span>🕒 ${timeAgo(commit.date)}</span>
      </div>
    </a>
  `).join('');
}

// Fungsi Ambil Data API
async function fetchCommits() {
  if (isPaused) return; 
  try {
    statusEl.className = 'status';
    statusEl.textContent = 'Memuat...';

    const response = await fetch('/api/commits');
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Gagal mengambil data');
    
    statusEl.textContent = 'LIVE';
    allCommits = data; // Simpan data ke variabel global
    handleSearch(); // Render dengan filter pencarian saat ini
    lastUpdatedEl.textContent = new Date().toLocaleTimeString('id-ID');
  } catch (error) {
    statusEl.className = 'status error';
    statusEl.textContent = 'OFFLINE';
    commitList.innerHTML = `<div class="loading">Gagal terhubung: ${error.message}</div>`;
  }
}

// Fungsi untuk mencari (Filter)
function handleSearch() {
  const keyword = searchInput.value.toLowerCase();
  const filtered = allCommits.filter(c => c.message.toLowerCase().includes(keyword) || c.author.toLowerCase().includes(keyword));
  renderCommits(filtered);
}

// Event Listener: Pencarian diketik
searchInput.addEventListener('input', handleSearch);

// Event Listener: Tombol Pause/Resume
pauseBtn.addEventListener('click', () => {
  isPaused = !isPaused;
  if (isPaused) {
    pauseBtn.textContent = '▶ Resume Auto-Refresh';
    pauseBtn.classList.add('paused');
    statusEl.textContent = 'PAUSED';
    statusEl.className = 'status error'; // Ubah warna jadi merah
  } else {
    pauseBtn.textContent = '⏸ Pause Auto-Refresh';
    pauseBtn.classList.remove('paused');
    fetchCommits(); // Langsung tarik data saat resume
  }
});

// Jalankan pertama kali & interval 30 detik
fetchCommits();
setInterval(fetchCommits, 30000);
