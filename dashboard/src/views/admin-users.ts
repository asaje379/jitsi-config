import { layout } from './layout.js'

export function adminUsersPage(): string {
  return layout('Gestion des utilisateurs', `
    <div class="page-header">
      <h1>Gestion des utilisateurs</h1>
      <button class="btn btn-primary" onclick="showCreateForm()">+ Nouvel utilisateur</button>
    </div>

    <div id="create-form" class="auth-card" hidden>
      <h2>Créer un utilisateur</h2>
      <form id="user-form">
        <div class="form-group">
          <label for="username">Nom d'utilisateur</label>
          <input type="text" id="username" name="username" required>
        </div>
        <div class="form-group">
          <label for="password">Mot de passe (min. 6 caractères)</label>
          <input type="password" id="password" name="password" required minlength="6">
        </div>
        <div class="form-group">
          <label for="role">Rôle</label>
          <select id="role" name="role">
            <option value="user">Utilisateur</option>
            <option value="admin">Administrateur</option>
          </select>
        </div>
        <div id="error" class="error-msg" hidden></div>
        <div class="form-actions">
          <button type="button" class="btn btn-outline" onclick="hideCreateForm()">Annuler</button>
          <button type="submit" class="btn btn-primary">Créer</button>
        </div>
      </form>
    </div>

    <table class="data-table" id="users-table">
      <thead>
        <tr><th>ID</th><th>Nom d'utilisateur</th><th>Rôle</th><th>Créé le</th><th>Actions</th></tr>
      </thead>
      <tbody id="users-body">
        <tr><td colspan="5">Chargement...</td></tr>
      </tbody>
    </table>
  `, {
    scripts: `<script>
      if (!getToken()) window.location.href = '/login';
      if (getUser().role !== 'admin') window.location.href = '/dashboard';

      function showCreateForm() { document.getElementById('create-form').hidden = false; }
      function hideCreateForm() { document.getElementById('create-form').hidden = true; }

      async function loadUsers() {
        const res = await authFetch('/api/users');
        if (!res || !res.ok) return;
        const users = await res.json();
        const tbody = document.getElementById('users-body');
        const currentUser = getUser();

        tbody.innerHTML = users.map(u => {
          const date = new Date(u.created_at).toLocaleDateString('fr-FR');
          const canDelete = u.id !== currentUser.id;
          return \`<tr>
            <td>\${u.id}</td>
            <td>\${u.username}</td>
            <td><span class="badge badge-\${u.role}">\${u.role}</span></td>
            <td>\${date}</td>
            <td>\${canDelete ? '<button class="btn btn-sm btn-danger" onclick="deleteUser(' + u.id + ')">Supprimer</button>' : '<span class="text-muted">Vous</span>'}</td>
          </tr>\`;
        }).join('');
      }

      async function deleteUser(id) {
        if (!confirm('Supprimer cet utilisateur ?')) return;
        const res = await authFetch('/api/users/' + id, { method: 'DELETE' });
        if (res && res.ok) loadUsers();
      }

      document.getElementById('user-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const errEl = document.getElementById('error');
        errEl.hidden = true;

        const res = await authFetch('/api/users', {
          method: 'POST',
          body: JSON.stringify({
            username: document.getElementById('username').value,
            password: document.getElementById('password').value,
            role: document.getElementById('role').value
          })
        });

        if (!res) return;
        const data = await res.json();
        if (res.ok) {
          hideCreateForm();
          document.getElementById('user-form').reset();
          loadUsers();
        } else {
          errEl.textContent = data.error;
          errEl.hidden = false;
        }
      });

      loadUsers();
    </script>`
  })
}
