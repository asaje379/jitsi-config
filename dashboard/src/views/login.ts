import { layout } from './layout.js'

export function loginPage(): string {
  return layout('Connexion', `
    <div class="auth-card">
      <h1>Connexion</h1>
      <form id="login-form">
        <div class="form-group">
          <label for="username">Nom d'utilisateur</label>
          <input type="text" id="username" name="username" required autofocus>
        </div>
        <div class="form-group">
          <label for="password">Mot de passe</label>
          <input type="password" id="password" name="password" required>
        </div>
        <div id="error" class="error-msg" hidden></div>
        <button type="submit" class="btn btn-primary">Se connecter</button>
      </form>
    </div>
  `, {
    noAuth: true,
    scripts: `<script>
      if (getToken()) window.location.href = '/dashboard';

      document.getElementById('login-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const errEl = document.getElementById('error');
        errEl.hidden = true;

        const res = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            username: document.getElementById('username').value,
            password: document.getElementById('password').value
          })
        });

        const data = await res.json();
        if (res.ok) {
          setAuth(data.token, data.user);
          window.location.href = '/dashboard';
        } else {
          errEl.textContent = data.error;
          errEl.hidden = false;
        }
      });
    </script>`
  })
}
