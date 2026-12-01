import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.yosvanny.gymtrack',
  appName: 'GymTrack',
  webDir: 'www',
  server: {
    // La API local usa http://, así que la app también se sirve con http
    // y se permite tráfico sin cifrar (solo para desarrollo).
    androidScheme: 'http',
    cleartext: true,
  },
};

export default config;
