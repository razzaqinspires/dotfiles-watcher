const commitList = document.getElementById('commit-list');
const statusEl = document.getElementById('status');
const searchInput = document.getElementById('search-input');
const pauseBtn = document.getElementById('pause-btn');
const totalCommitsEl = document.getElementById('total-commits');
const lastCommitTimeEl = document.getElementById('last-commit-time');
const tabs = document.querySelectorAll('.tab');

let allCommits = [];
let isPaused = false;
let currentFilter = 'all';
let currentSearch = '';

function getTag(msg) {
  const m = msg.toLowerCase();
  if (m.startsWith('sync')) return '<span class="tag tag-sync">SYNC</span>';
  if (m.startsWith('feat')) return '<span class="tag tag-feat">FEAT</span>';
  if (m.startsWith('fix')) return '<span class="tag tag-fix">FIX</span>';
  return '';
}

function timeAgo(dateStr) {
  const diff = Math.floor((new Date() - new Date(dateStr)) / 60000);
  if (diff < 1) return "Baru saja";
  if (diff < 60) return `${diff} mnt lalu`;
  if (diff < 1440) return `${Math.floor(diff/60)} jam lalu`;
  return `${Math.floor(diff/1440)} hari lalu`;
}

function render(data) {
  if (!data || data.length === 0) {
    commitList.innerHTML = '<div style="text-align:center; padding: 2rem; color: #a6adc8;">Tidak ada commit ditemukan.</div>';
    return;
  }

  commitList.innerHTML = data.map(c => `
    <div class="commit-card">
      <div class="commit-info">
        <div class="commit-msg">${getTag(c.message)} ${c.message}</div>
        <div class="commit-meta">
          <span><i class="ph-fill ph-user"></i> ${c.author}</span>
          <span><i class="ph-fill ph-clock"></i> ${timeAgo(c.date)}</span>
        </div>
      </div>
      <button class="copy-btn" data-sha="${c.sha}" title="Copy SHA"><i class="ph ph-copy"></i></button>
    </div>
  `).join('');

  // Setup Copy Button
  document.querySelectorAll('.copy-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const sha = e.currentTarget.getAttribute('data-sha');
      navigator.clipboard.writeText(sha);
      const original = e.currentTarget.innerHTML;
      e.currentTarget.innerHTML = '<i class="ph-bold ph-check"></i>';
      e.currentTarget.classList.add('copied');
      setTimeout(() => {
        e.currentTarget.innerHTML = original;
        e.currentTarget.classList.remove('copied');
      }, 2000);
    });
  });
}

function applyFilter() {
  const filtered = allCommits.filter(c => {
    const matchSearch = c.message.toLowerCase().includes(currentSearch) || c.author.toLowerCase().includes(currentSearch);
    const matchTab = currentFilter === 'all' || c.message.toLowerCase().startsWith(currentFilter);
    return matchSearch && matchTab;
  });
  render(filtered);
}

async function fetchCommits() {
  if (isPaused) return;
  try {
    if (allCommits.length === 0) {
      commitList.innerHTML = '<div class="skeleton-card"></div><div class="skeleton-card"></div><div class="skeleton-card"></div>';
    }
    
    statusEl.className = 'status';
    statusEl.innerHTML = '<span class="dot"></span> Memuat...';

    const res = await fetch('/api/commits');
    const data = await res.json();
    if (!res.ok) throw new Error(data.error);

    statusEl.innerHTML = '<span class="dot"></span> Terhubung';
    allCommits = data;
    
    // Update Stats
    totalCommitsEl.textContent = data.length;
    if (data.length > 0) lastCommitTimeEl.textContent = timeAgo(data[0].date);

    applyFilter();
  } catch (err) {
    statusEl.className = 'status error';
    statusEl.innerHTML = '<span class="dot"></span> Offline';
    if (allCommits.length === 0) commitList.innerHTML = `<div style="color:var(--red); text-align:center;">Gagal: ${err.message}</div>`;
  }
}

// Event Listeners
searchInput.addEventListener('input', (e) => { currentSearch = e.target.value.toLowerCase(); applyFilter(); });

tabs.forEach(tab => {
  tab.addEventListener('click', (e) => {
    tabs.forEach(t => t.classList.remove('active'));
    e.target.classList.add('active');
    currentFilter = e.target.getAttribute('data-filter');
    applyFilter();
  });
});

pauseBtn.addEventListener('click', () => {
  isPaused = !isPaused;
  if (isPaused) {
    pauseBtn.innerHTML = '<i class="ph-bold ph-play"></i> Lanjutkan Refresh';
    pauseBtn.classList.add('paused');
    statusEl.innerHTML = '<span class="dot"></span> Dijeda (Paused)';
    statusEl.className = 'status error';
  } else {
    pauseBtn.innerHTML = '<i class="ph-bold ph-pause"></i> Jeda Auto-Refresh';
    pauseBtn.classList.remove('paused');
    fetchCommits();
  }
});

fetchCommits();
setInterval(fetchCommits, 30000);
