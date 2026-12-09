import { defineConfig } from 'vite'
import basicSsl from '@vitejs/plugin-basic-ssl'

// 휴대폰 자이로(기울기) 센서는 https 에서만 동작하므로 개발 서버를 https 로 띄운다.
export default defineConfig({
  // GitHub Pages 처럼 하위 주소(…/저장소이름/)에 올려도 동작하도록 상대 경로로 빌드
  base: './',
  plugins: [basicSsl()],
  server: {
    host: true,   // 같은 와이파이의 휴대폰에서 접속 가능
    port: 5173,
  },
})
