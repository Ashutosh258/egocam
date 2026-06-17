// Central runtime configuration for the app.
//
// React Native does not read a .env file at runtime, so values the JS bundle
// needs live here. The presigned-URL backend base URL defaults to the Android
// emulator alias (10.0.2.2 maps to the host machine's localhost). Override
// per-environment by editing this file or wiring in react-native-config for
// build-time injection.
export const PRESIGNED_URL_API: string =
  (typeof process !== 'undefined' && process.env?.PRESIGNED_URL_API) ||
  'http://10.0.2.2:3001';

// Maximum upload attempts before a recording is parked in `failed` for manual
// retry from the dashboard.
export const UPLOAD_MAX_RETRIES = 6;
