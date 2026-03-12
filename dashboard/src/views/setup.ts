import { layout } from './layout.js'

export function setupPage(): string {
  return layout('Configuration initiale', `
    <div class="auth-card">
      <h1>Configuration initiale</h1>
      <p>Créez le premier compte administrateur pour accéder au dashboard.</p>
      <form id="setup-form">
        <div class="form-group">
          <label for="username">Nom d'utilisateur</label>
          <input type="text" id="username" name="username" required autofocus>
        </div>
        <div class="form-group">
          <label for="password">Mot de passe (min. 6 caractères)</label>
          <input type="password" id="password" name="password" required minlength="6">
        </div>
        <div class="form-group">
          <label for="password2">Confirmer le mot de passe</label>
          <input type="password" id="password2" name="password2" required minlength="6">
        </div>
        <div id="error" class="error-msg" hidden></div>
        <button type="submit" class="btn btn-primary">Créer le compte admin</button>
      </form>
    </div>
  `, {
    noAuth: true,
    scripts: `<script>
      document.getElementById('setup-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const errEl = document.getElementById('error');
        errEl.hidden = true;

        const password = document.getElementById('password').value;
        const password2 = document.getElementById('password2').value;

        if (password !== password2) {
          errEl.textContent = 'Les mots de passe ne correspondent pas';
          errEl.hidden = false;
          return;
        }

        const res = await fetch('/api/auth/setup', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            username: document.getElementById('username').value,
            password: password
          })
        });

        const data = await res.json();
        if (res.ok) {
          window.location.href = '/login';
        } else {
          errEl.textContent = data.error;
          errEl.hidden = false;
        }
      });
    </script>`
  })
}
