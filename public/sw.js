// 홈 화면 설치(PWA)를 위한 최소 서비스 워커.
// 일부러 아무것도 저장(캐시)하지 않는다: 새로 배포한 화면·용어 DB가 바로 보이게 하고,
// 옛 화면이 남아 시연을 망치는 일을 막기 위해서다.
// (인터넷이 끊겼을 때의 대비는 앱 안의 "저장된 결과"가 맡는다)
self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()))
