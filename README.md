# MisNotas

Aplicación de tareas con Expo SDK 58 y TypeScript. Interfaz en español y código en inglés.

## Uso

Requiere Node.js 24. Usa una versión de Node activa en tu terminal.

```sh
npm ci
npm start
```

Permite crear tareas con notas, editarlas, completarlas, buscarlas sin distinguir acentos y filtrar por estado. El borrado pide confirmación y permite deshacer desde el aviso. Los datos se guardan en el dispositivo con AsyncStorage, sin cuenta ni servidor.

## Comprobaciones

```sh
npm test
npm run typecheck
npm run lint
npx expo export --platform web
```

Se escribieron y ejecutaron primero las pruebas del dominio, comprobando el fallo inicial antes de implementar las funciones. Cubren validación, edición inmutable, búsqueda, filtros y lectura de datos corruptos. No son pruebas de interacción ni sustituyen las pruebas en dispositivos.

## Organización

- `src/app`: rutas y configuración de Expo Router.
- `src/features/tasks/task.ts`: modelo, validación y operaciones puras.
- `src/features/tasks/task-repository.ts`: contrato de persistencia y adaptador de AsyncStorage.
- `src/features/tasks/use-tasks.ts`: carga y cambios; recibe un repositorio para permitir sustituir el almacenamiento.
- `src/features/tasks/task-screen.tsx`: presentación y acciones de la pantalla.
- `tests`: pruebas con el ejecutor integrado de Node, sin dependencias de pruebas adicionales.

La separación mantiene la lógica independiente de React y del almacenamiento, siguiendo responsabilidad única e inversión de dependencias sin añadir capas innecesarias.

## Diseño

Componentes de React Native, listas virtualizadas, áreas táctiles de al menos 48 puntos, etiquetas para lectores de pantalla, tipografía del sistema, modo oscuro y espacio seguro. La forma del control de completado se adapta a iOS y Android. El diseño toma criterios de Material Design y Human Interface Guidelines; requiere validación visual y de accesibilidad en ambas plataformas.

## Referencias

- [Expo SDK 58](https://docs.expo.dev/versions/v58.0.0/)
- [AsyncStorage para SDK 58](https://docs.expo.dev/versions/v58.0.0/sdk/async-storage/)
- [Componentes nativos](https://reactnative.dev/docs/components-and-apis)

Pendiente de comprobar manualmente en Android e iOS: teclado, lector de pantalla, texto ampliado y persistencia después de cerrar la aplicación. Los iconos de instalación siguen siendo los de la plantilla inicial.
