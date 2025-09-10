import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.example.viewer3d',
  appName: '3D Viewer App',
  webDir: 'dist/public',
  server: {
    androidScheme: 'https'
  }
};

export default config;
