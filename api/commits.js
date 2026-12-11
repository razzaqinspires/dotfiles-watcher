module.exports = async (req, res) => {
  const token = process.env.GITHUB_TOKEN;
  const owner = 'razzaqinspires';
  const repo = 'dotfiles-termux';

  if (!token) {
    return res.status(500).json({ error: 'Token GitHub belum diset di Vercel.' });
  }

  try {
    const response = await fetch(`https://api.github.com/repos/${owner}/${repo}/commits?per_page=50`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Accept': 'application/vnd.github.v3+json',
        'User-Agent': 'Vercel-Dotfiles-Watcher'
      },
    });

    if (!response.ok) throw new Error('Gagal mengambil data dari GitHub');

    const data = await response.json();
    
    // Rapikan data agar ringan dikirim ke website
    const simplified = data.map(item => ({
      sha: item.sha.substring(0, 7),
      message: item.commit.message,
      author: item.commit.author.name,
      date: item.commit.author.date,
      url: item.html_url
    }));

    // Simpan cache 30 detik agar tidak kena limit API GitHub
    res.setHeader('Cache-Control', 's-maxage=30, stale-while-revalidate');
    res.status(200).json(simplified);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
