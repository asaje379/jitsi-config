const JITSI_DOMAIN = process.env.JITSI_DOMAIN || "jitsi.localhost";

export function joinPage(roomName: string): string {
	return `<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Rejoindre la réunion — Jitsi Dashboard</title>
  <link rel="icon" type="image/png" href="/public/favicon.png">
  <link rel="stylesheet" href="/public/css/style.css">
</head>
<body class="join-page">
  <div id="jitsi-container" class="jitsi-fullscreen"></div>

  <script src="/public/external_api.js"></script>
  <script>
    const roomName = '${roomName}';
    const jitsiDomain = '${JITSI_DOMAIN}';

    const api = new JitsiMeetExternalAPI(jitsiDomain, {
      roomName: roomName,
      parentNode: document.getElementById('jitsi-container'),
      width: '100%',
      height: '100%',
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

    api.addEventListener('readyToClose', () => {
      document.body.innerHTML = '<div class="join-ended"><h2>La réunion est terminée</h2><p>Vous pouvez fermer cette page.</p></div>';
    });
  </script>
</body>
</html>`;
}
