import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.distroflow.app',
  appName: 'DistroFlow',
  webDir: 'build',
  server: {
    androidScheme: 'http',  // <--- ADD THIS
    cleartext: true         // <--- ADD THIS (Allows http://192...)
  }
};

export default config;