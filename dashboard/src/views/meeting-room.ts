import { layout } from "./layout.js";

const JITSI_DOMAIN = process.env.JITSI_DOMAIN || "jitsi.localhost";

export function meetingRoomPage(roomName: string): string {
	return layout(
		"Réunion",
		`
    <div class="meeting-header" id="meeting-header">
      <div>
        <h1 id="meeting-title">Chargement...</h1>
        <p id="meeting-date" class="meeting-date"></p>
      </div>
      <div class="meeting-header-actions">
        <span id="participant-count" class="badge">0 participant(s)</span>
        <button class="btn btn-sm btn-outline" id="copy-link-btn">Copier le lien d'invitation</button>
        <a href="/dashboard" class="btn btn-sm">Retour</a>
      </div>
    </div>

    <div id="jitsi-container" class="jitsi-container"></div>
  `,
		{
			scripts: `
    <script src="/public/external_api.js"></script>
    <script>
      if (!getToken()) window.location.href = '/login';

      const roomName = '${roomName}';
      const jitsiDomain = '${JITSI_DOMAIN}';
      let participantCount = 0;

      authFetch('/api/meetings/' + roomName).then(r => r.json()).then(m => {
        document.getElementById('meeting-title').textContent = m.title || roomName;
        if (m.scheduled_at) {
          const d = new Date(m.scheduled_at);
          document.getElementById('meeting-date').textContent = d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' });
        }
      });

      document.getElementById('copy-link-btn').addEventListener('click', () => {
        navigator.clipboard.writeText(window.location.origin + '/join/' + roomName)
          .then(() => alert('Lien copié !'));
      });

      const user = getUser();
      const api = new JitsiMeetExternalAPI(jitsiDomain, {
        roomName: roomName,
        parentNode: document.getElementById('jitsi-container'),
        width: '100%',
        height: '100%',
        userInfo: { displayName: user.username || 'Utilisateur' },
        configOverwrite: {
          prejoinConfig: { enabled: true },
          startWithAudioMuted: true,
          startWithVideoMuted: false
        },
        interfaceConfigOverwrite: {
          SHOW_JITSI_WATERMARK: false,
          SHOW_BRAND_WATERMARK: true,
          BRAND_WATERMARK_LINK: '',
          DEFAULT_LOGO_URL: '/public/favicon.png'
        }
      });

      api.addEventListener('videoConferenceJoined', (e) => {
        console.log('Rejoint la conférence', e);
      });

      api.addEventListener('videoConferenceLeft', () => {
        console.log('Quitté la conférence');
      });

      api.addEventListener('participantJoined', () => {
        participantCount++;
        document.getElementById('participant-count').textContent = participantCount + ' participant(s)';
      });

      api.addEventListener('participantLeft', () => {
        participantCount = Math.max(0, participantCount - 1);
        document.getElementById('participant-count').textContent = participantCount + ' participant(s)';
      });

      api.addEventListener('readyToClose', () => {
        window.location.href = '/dashboard';
      });
    </script>`,
		},
	);
}
