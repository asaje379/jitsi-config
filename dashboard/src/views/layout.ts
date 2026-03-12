export function layout(title: string, body: string, opts?: { scripts?: string; noAuth?: boolean }): string {
  return `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title} — Jitsi Dashboard</title>
  <link rel="icon" type="image/png" href="/public/favicon.png">
  <link rel="stylesheet" href="/public/css/style.css">
</head>
<body>
  ${opts?.noAuth ? '' : `
  <nav class="navbar">
    <a href="/dashboard" class="nav-brand">Jitsi Dashboard</a>
    <div class="nav-links" id="nav-links"></div>
  </nav>`}
  <main class="container">
    ${body}
  </main>
  <script>
    const TOKEN_KEY = 'jitsi_dashboard_token';
    const USER_KEY = 'jitsi_dashboard_user';

    function getToken() { return localStorage.getItem(TOKEN_KEY); }
    function getUser() { try { return JSON.parse(localStorage.getItem(USER_KEY) || '{}'); } catch { return {}; } }
    function setAuth(token, user) { localStorage.setItem(TOKEN_KEY, token); localStorage.setItem(USER_KEY, JSON.stringify(user)); }
    function clearAuth() { localStorage.removeItem(TOKEN_KEY); localStorage.removeItem(USER_KEY); }

    function authFetch(url, opts = {}) {
      const token = getToken();
      if (!token) { window.location.href = '/login'; return Promise.reject('No token'); }
      return fetch(url, {
        ...opts,
        headers: { ...opts.headers, 'Authorization': 'Bearer ' + token, 'Content-Type': 'application/json' }
      }).then(r => {
        if (r.status === 401) { clearAuth(); window.location.href = '/login'; }
        return r;
      });
    }

    // Build nav links
    const navEl = document.getElementById('nav-links');
    if (navEl) {
      const user = getUser();
      if (user.username) {
        navEl.innerHTML = \`
          <a href="/dashboard">Réunions</a>
          \${user.role === 'admin' ? '<a href="/dashboard/admin/users">Utilisateurs</a>' : ''}
          <span class="nav-user">\${user.username} (\${user.role})</span>
          <a href="#" onclick="clearAuth(); window.location.href='/login';">Déconnexion</a>
        \`;
      }
    }
  </script>
  ${opts?.scripts || ''}
</body>
</html>`
}
