# MisEventos

Aplicación para registrar problemas en la ciudad con Expo SDK 58, React Native, Expo Router y TypeScript. Capacitor ejecuta la exportación web de Expo en Android e iOS y habilita el acceso a la cámara y la geolocalización.

Para crear un evento, escribe un título, toma una foto con la cámara y guarda. La aplicación registra la ubicación del dispositivo al guardar. Puedes buscar, editar, filtrar, eliminar y marcar eventos como completados. Los eventos y sus fotos se guardan en el dispositivo. La aplicación comienza con una lista de eventos vacía.

## Ejecutar en Android o iOS

Usa Node.js 24 y prepara Android Studio para Android o Xcode en macOS para iOS. Para probar la cámara y la ubicación, utiliza un dispositivo físico.

```sh
npm ci
npm run build:mobile
```

Genera el proyecto correspondiente una sola vez.

```sh
npx cap add android
npx cap add ios --packagemanager SPM
```

Después de modificar la app, ejecuta `npm run sync:mobile` para exportar y sincronizar los proyectos generados. La sincronización aplica los permisos nativos. Para abrir el proyecto de tu plataforma, usa `npx cap open android` o `npx cap open ios`.

Para previsualizar la interfaz en el navegador, puedes ejecutar `npm start` y presionar `w`. El registro con cámara se prueba desde la aplicación de Capacitor.

## Comprobaciones

```sh
npm test
npm run typecheck
npm run lint
npm run build:mobile
```

## Documentación

- [Expo SDK 58](https://docs.expo.dev/versions/v58.0.0/)
- [Flujo de desarrollo con Capacitor](https://capacitorjs.com/docs/basics/workflow)
- [Cámara](https://capacitorjs.com/docs/apis/camera)
- [Geolocalización](https://capacitorjs.com/docs/apis/geolocation)
