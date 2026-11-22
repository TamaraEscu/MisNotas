import { Camera, EncodingType } from '@capacitor/camera';
import { Capacitor } from '@capacitor/core';
import { Directory, Filesystem } from '@capacitor/filesystem';
import { Geolocation } from '@capacitor/geolocation';
import type { EventLocation } from './event';

export async function takeEventPhoto() {
  if (!Capacitor.isNativePlatform()) {
    throw new Error('Abre la aplicación de Android o iOS para tomar la foto.');
  }
  const photo = await Camera.takePhoto({
    quality: 78,
    encodingType: EncodingType.JPEG,
    targetWidth: 1280,
    targetHeight: 1280,
  });
  if (!photo.uri || !photo.webPath) throw new Error('La cámara no devolvió una foto.');
  return { uri: photo.uri, preview: photo.webPath };
}

export async function getEventLocation(): Promise<EventLocation> {
  const { coords } = await Geolocation.getCurrentPosition({
    enableHighAccuracy: true,
    maximumAge: 0,
    timeout: 15000,
  });
  return { latitude: coords.latitude, longitude: coords.longitude };
}

export function saveEventPhoto(source: string, filename: string) {
  return Filesystem.copy({ from: source, to: filename, toDirectory: Directory.Data });
}

export async function getEventPhotoUrl(filename: string) {
  const { uri } = await Filesystem.getUri({ path: filename, directory: Directory.Data });
  return Capacitor.convertFileSrc(uri);
}

export function deleteEventPhoto(filename: string) {
  return Filesystem.deleteFile({ path: filename, directory: Directory.Data });
}
