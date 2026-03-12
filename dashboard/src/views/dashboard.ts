import { layout } from './layout.js'

export function dashboardPage(): string {
  return layout('Mes réunions', `
    <div class="page-header">
      <h1>Mes réunions</h1>
      <a href="/dashboard/meeting/new" class="btn btn-primary">+ Nouvelle réunion</a>
    </div>

    <div id="meetings-list" class="meetings-grid">
      <p class="loading">Chargement...</p>
    </div>
  `, {
    scripts: `<script>
      if (!getToken()) window.location.href = '/login';

      async function loadMeetings() {
        const res = await authFetch('/api/meetings');
        if (!res || !res.ok) return;
        const meetings = await res.json();
        const container = document.getElementById('meetings-list');

        if (meetings.length === 0) {
          container.innerHTML = '<p class="empty-state">Aucune réunion. Créez-en une !</p>';
          return;
        }

        container.innerHTML = meetings.map(m => {
          const date = new Date(m.scheduled_at);
          const dateStr = date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' });
          const joinUrl = window.location.origin + '/join/' + m.room_name;
          return \`
            <div class="meeting-card">
              <div class="meeting-info">
                <h3>\${m.title}</h3>
                <p class="meeting-date">\${dateStr}</p>
                <p class="meeting-creator">Par \${m.creator_name}</p>
              </div>
              <div class="meeting-actions">
                <a href="/dashboard/meeting/\${m.room_name}" class="btn btn-sm">Rejoindre</a>
                <button class="btn btn-sm btn-outline" onclick="copyLink('\${joinUrl}')">Copier le lien</button>
                <button class="btn btn-sm btn-danger" onclick="deleteMeeting(\${m.id})">Supprimer</button>
              </div>
            </div>
          \`;
        }).join('');
      }

      function copyLink(url) {
        navigator.clipboard.writeText(url).then(() => alert('Lien copié !'));
      }

      async function deleteMeeting(id) {
        if (!confirm('Supprimer cette réunion ?')) return;
        const res = await authFetch('/api/meetings/' + id, { method: 'DELETE' });
        if (res && res.ok) loadMeetings();
      }

      loadMeetings();
    </script>`
  })
}
