import { layout } from './layout.js'

export function meetingNewPage(): string {
  return layout('Nouvelle réunion', `
    <div class="auth-card">
      <h1>Nouvelle réunion</h1>
      <form id="meeting-form">
        <div class="form-group">
          <label for="title">Titre de la réunion</label>
          <input type="text" id="title" name="title" required autofocus placeholder="Ex: Réunion d'équipe">
        </div>
        <div class="form-group">
          <label for="scheduled_at">Date et heure</label>
          <input type="datetime-local" id="scheduled_at" name="scheduled_at" required>
        </div>
        <div id="error" class="error-msg" hidden></div>
        <div class="form-actions">
          <a href="/dashboard" class="btn btn-outline">Annuler</a>
          <button type="submit" class="btn btn-primary">Créer la réunion</button>
        </div>
      </form>
    </div>
  `, {
    scripts: `<script>
      if (!getToken()) window.location.href = '/login';

      const now = new Date();
      now.setHours(now.getHours() + 1);
      now.setMinutes(0);
      document.getElementById('scheduled_at').value = now.toISOString().slice(0, 16);

      document.getElementById('meeting-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const errEl = document.getElementById('error');
        errEl.hidden = true;

        const res = await authFetch('/api/meetings', {
          method: 'POST',
          body: JSON.stringify({
            title: document.getElementById('title').value,
            scheduled_at: new Date(document.getElementById('scheduled_at').value).toISOString()
          })
        });

        if (!res) return;
        const data = await res.json();
        if (res.ok) {
          window.location.href = '/dashboard/meeting/' + data.room_name;
        } else {
          errEl.textContent = data.error;
          errEl.hidden = false;
        }
      });
    </script>`
  })
}
