const { copyFileSync, mkdirSync, readFileSync, writeFileSync } = require('node:fs');
const { join } = require('node:path');

const { CAPACITOR_ROOT_DIR: root, CAPACITOR_PLATFORM_NAME: platform } = process.env;

function addEntries(path, entries, closingTag) {
  const original = readFileSync(path, 'utf8');
  const missing = entries
    .filter(([key]) => !original.includes(key))
    .map(([, entry]) => entry);
  if (missing.length === 0) return;
  const end = original.lastIndexOf(closingTag);
  if (end === -1) throw new Error(`No se encontró ${closingTag} en ${path}`);
  writeFileSync(path, original.slice(0, end) + missing.join('\n') + '\n' + original.slice(end));
}

if (platform === 'android') {
  const main = join(root, 'android/app/src/main');
  const manifest = join(main, 'AndroidManifest.xml');
  addEntries(manifest,
    ['ACCESS_COARSE_LOCATION', 'ACCESS_FINE_LOCATION'].map(permission => [
      `android.permission.${permission}`,
      `    <uses-permission android:name="android.permission.${permission}" />`,
    ]),
    '</manifest>');
  const res = join(main, 'res');
  const icons = join(res, 'drawable-nodpi');
  const adaptive = join(res, 'drawable-v26');
  mkdirSync(icons, { recursive: true });
  mkdirSync(adaptive, { recursive: true });
  const assets = join(root, 'assets/images');
  copyFileSync(join(assets, 'icon.png'), join(icons, 'city_event_icon.png'));
  copyFileSync(join(assets, 'android-icon-background.png'), join(icons, 'city_event_background.png'));
  copyFileSync(join(assets, 'android-icon-foreground.png'), join(icons, 'city_event_foreground.png'));
  writeFileSync(join(adaptive, 'city_event_icon.xml'), [
    '<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">',
    '    <background android:drawable="@drawable/city_event_background" />',
    '    <foreground android:drawable="@drawable/city_event_foreground" />',
    '</adaptive-icon>',
  ].join('\n'));
  const xml = readFileSync(manifest, 'utf8')
    .replace('android:icon="@mipmap/ic_launcher"', 'android:icon="@drawable/city_event_icon"')
    .replace('android:roundIcon="@mipmap/ic_launcher_round"', 'android:roundIcon="@drawable/city_event_icon"');
  writeFileSync(manifest, xml);
}

if (platform === 'ios') {
  const location = 'MisEventos usa tu ubicación para registrar dónde ocurre el evento.';
  addEntries(join(root, 'ios/App/App/Info.plist'), Object.entries({
    NSCameraUsageDescription: 'MisEventos usa la cámara para fotografiar el evento que reportas.',
    NSLocationWhenInUseUsageDescription: location,
    NSLocationAlwaysAndWhenInUseUsageDescription: location,
  }).map(([key, text]) => [`<key>${key}</key>`, `\t<key>${key}</key>\n\t<string>${text}</string>`]), '</dict>');
  copyFileSync(join(root, 'assets/images/icon.png'),
    join(root, 'ios/App/App/Assets.xcassets/AppIcon.appiconset/AppIcon-512@2x.png'));
}
