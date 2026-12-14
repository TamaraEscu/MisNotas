import { useColorScheme } from '@/hooks/use-color-scheme';
import { useMemo, useRef, useState } from 'react';
import { ActivityIndicator, FlatList, Image, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StatusBar, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { logoutUser } from '../auth/auth-service';
import { createEvent, selectEvents, updateEvent, type Event, type EventFilter } from './event';
import { deleteEventPhoto, getEventLocation, getEventPhotoUrl, saveEventPhoto, takeEventPhoto } from './event-device';
import { createEventRepository } from './event-repository';
import { useEvents } from './use-events';
const light = { background: '#FAF9F6', surface: '#FFFFFF', text: '#252923', muted: '#646B62', line: '#DADDD5', accent: '#385D42', tint: '#E7EEE4', danger: '#A12E28' };
const dark: typeof light = { background: '#171B17', surface: '#222822', text: '#EFF2E9', muted: '#B0B9AB', line: '#424B40', accent: '#B4D3AC', tint: '#303F30', danger: '#FFB4AB' };
const filters: { value: EventFilter; label: string }[] = [
  { value: 'all', label: 'Todos' }, { value: 'pending', label: 'Pendientes' }, { value: 'completed', label: 'Completados' },
];

function generateEventId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function Action({ label, onPress, colors, primary = false, disabled = false }: {
  label: string;
  onPress: () => void;
  colors: typeof light;
  primary?: boolean;
  disabled?: boolean;
}) {
  return <Pressable accessibilityRole="button" disabled={disabled} onPress={onPress}
    style={({ pressed }) => [styles.button, { backgroundColor: primary ? colors.accent : colors.tint, opacity: disabled ? 0.4 : pressed ? 0.7 : 1 }]}>
    <Text style={[styles.buttonText, { color: primary ? colors.background : colors.accent }]}>{label}</Text>
  </Pressable>;
}

export default function EventScreen({ userId }: { userId: string }) {
  const colors = useColorScheme() === 'dark' ? dark : light;
  const repository = useMemo(() => createEventRepository(userId), [userId]);
const { events, loading, saving, error, reload, change } = useEvents(repository);
  const [filter, setFilter] = useState<EventFilter>('all');
  const [query, setQuery] = useState('');
  const [editor, setEditor] = useState<{ event?: Event } | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [message, setMessage] = useState('');
  const [deleting, setDeleting] = useState(false);
  const [deleted, setDeleted] = useState<Event | null>(null);
  const [photo, setPhoto] = useState<Awaited<ReturnType<typeof takeEventPhoto>> | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [deviceWork, setDeviceWork] = useState<'camera' | 'location' | null>(null);
  const deviceBusy = useRef(false);
  const editorSession = useRef(0);
  const pending = events.filter(event => !event.completed).length;
  const visible = selectEvents(events, filter, query);
  const textColor = { color: colors.text };

  async function handleLogout() {
    try {
        await logoutUser();
    } catch {
        setMessage('No se pudo cerrar la sesión. Inténtalo nuevamente.');
    }
}

  function openEditor(event?: Event) {
    const session = ++editorSession.current;
    setTitle(event?.title ?? '');
    setDescription(event?.description ?? '');
    setPhoto(null);
    setPreview(null);
    setMessage('');
    setDeleting(false);
    setEditor({ event });
    if (event) {
      void getEventPhotoUrl(event.photo).then(url => {
        if (editorSession.current === session) setPreview(url);
      }).catch(() => {
        if (editorSession.current === session) setMessage('No se pudo abrir la foto del evento.');
      });
    }
  }
  function closeEditor() {
    if (saving || deviceBusy.current) return;
    editorSession.current++;
    setEditor(null);
    setPhoto(null);
    setPreview(null);
    setMessage('');
  }
  async function capturePhoto() {
    if (deviceBusy.current) return;
    deviceBusy.current = true;
    setDeviceWork('camera');
    setMessage('');
    try {
      const captured = await takeEventPhoto();
      setPhoto(captured);
      setPreview(captured.preview);
    } catch {
      setMessage('No se pudo tomar la foto. Abre la app en Android o iOS y verifica el permiso de cámara.');
    } finally {
      deviceBusy.current = false;
      setDeviceWork(null);
    }
  }
  async function persist(transform: (previous: Event[]) => Event[]) {
    try {
      const saved = await change(transform);
      if (saved) setMessage('');
      return saved;
    } catch {
      setMessage('No se pudo guardar el cambio. Inténtalo de nuevo.');
      return false;
    }
  }
  async function save() {
    if (!editor || deviceBusy.current) return;
    deviceBusy.current = true;
    let copiedPhoto: string | undefined;
    try {
      let event: Event;
      if (editor.event) {
        event = updateEvent(editor.event, title, description);
      } else {
        if (!photo) throw new Error('Toma una foto para registrar el evento.');
        setDeviceWork('location');
        setMessage('');
        const location = await getEventLocation().catch(() => {
          throw new Error('No se pudo obtener la ubicación. Activa la ubicación, verifica el permiso e inténtalo de nuevo.');
        });
        const id = generateEventId();
        event = createEvent(id, title, description, `${id}.jpg`, location);
        copiedPhoto = event.photo;
        await saveEventPhoto(photo.uri, event.photo).catch(() => {
          throw new Error('No se pudo guardar la foto. Vuelve a intentarlo.');
        });
      }
      const saved = await persist(previous => editor.event
        ? previous.map(item => item.id === event.id ? event : item)
        : [event, ...previous]);
      if (saved) {
        copiedPhoto = undefined;
        editorSession.current++;
        setEditor(null);
        setPhoto(null);
        setPreview(null);
      }
    } catch (failure) {
      setMessage(failure instanceof Error ? failure.message : 'No se pudo guardar el evento.');
    } finally {
      if (copiedPhoto) await deleteEventPhoto(copiedPhoto).catch(() => {});
      deviceBusy.current = false;
      setDeviceWork(null);
    }
  }
  function dismissDeleted() {
    if (saving) return;
    if (deleted) void deleteEventPhoto(deleted.photo).catch(() => {});
    setDeleted(null);
  }
  async function remove() {
    const event = editor?.event;
    if (event && await persist(previous => previous.filter(item => item.id !== event.id))) {
      dismissDeleted();
      setDeleted(event);
      setEditor(null);
    }
  }
  return <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
    <StatusBar barStyle={colors === dark ? 'light-content' : 'dark-content'} />
    <View style={styles.page}>
      <View style={styles.header}>
        <View style={styles.heading}>
          <View style={styles.grow}>
            <Text accessibilityRole="header" style={[styles.brand, textColor]}>
            MisEventos
            </Text>
            <Text style={[styles.caption, { color: colors.muted }]}>
             Reporta incidentes en tu ciudad.
             </Text>
          </View>

          <Action
            label="Cerrar sesión"
            onPress={() => { void handleLogout(); }}
            colors={colors}
            disabled={saving || !!deviceWork}
          />
        </View>
      </View>
      <View style={styles.heading}>
        <View style={styles.grow}>
          <Text accessibilityRole="header" style={[styles.title, textColor]}>Mis eventos</Text>
          <Text style={[styles.caption, { color: colors.muted }]}>{loading ? 'Cargando tus eventos…' : `${pending} ${pending === 1 ? 'pendiente' : 'pendientes'}`}</Text>
        </View>
        <Action label="+ Nuevo evento" onPress={() => openEditor()} colors={colors} primary disabled={loading || !!error} />
      </View>
      <TextInput accessibilityLabel="Buscar eventos" placeholder="Buscar en tus eventos" placeholderTextColor={colors.muted}
        value={query} onChangeText={setQuery} returnKeyType="search" clearButtonMode="while-editing"
        style={[styles.search, textColor, { backgroundColor: colors.surface, borderColor: colors.line }]} />
      <View accessibilityRole="tablist" style={[styles.filters, { borderColor: colors.line }]}>
        {filters.map(item => <Pressable key={item.value} accessibilityRole="tab" accessibilityState={{ selected: filter === item.value }}
          onPress={() => setFilter(item.value)} style={[styles.filter, filter === item.value && { borderBottomColor: colors.accent }]}>
          <Text style={[styles.filterText, { color: filter === item.value ? colors.accent : colors.muted }]}>{item.label}</Text>
        </Pressable>)}
      </View>
      {!!message && !editor && <Text accessibilityRole="alert" style={[styles.feedback, { color: colors.danger }]}>{message}</Text>}
      {loading ? <ActivityIndicator color={colors.accent} style={styles.empty} accessibilityLabel="Cargando eventos" /> : error ?
        <View style={styles.empty}><Text accessibilityRole="alert" style={[styles.emptyText, textColor]}>{error}</Text>
          <Action label="Reintentar" onPress={() => { void reload(); }} colors={colors} />
        </View> :
        <FlatList data={visible} keyExtractor={item => item.id} keyboardShouldPersistTaps="handled" contentContainerStyle={visible.length ? styles.list : styles.emptyList}
          ListEmptyComponent={<View style={styles.empty}>
            <Text style={[styles.emptyTitle, textColor]}>{query ? 'Sin coincidencias' : filter === 'completed' ? 'Aún no hay eventos completados' : filter === 'pending' && events.length ? 'Todo al día' : 'Empieza por un evento'}</Text>
            <Text style={[styles.emptyText, { color: colors.muted }]}>{query ? 'Prueba con otra palabra o cambia el filtro.' : events.length ? 'Tus eventos aparecerán aquí.' : 'Registra un problema que necesite atención.'}</Text>
            {!events.length && !query && <Action label="Crear mi primer evento" onPress={() => openEditor()} colors={colors} />}
          </View>}
          renderItem={({ item }) => <View style={[styles.row, { borderBottomColor: colors.line }]}>
            <Pressable accessibilityRole="checkbox" accessibilityLabel={`Completar: ${item.title}`} accessibilityState={{ checked: item.completed, disabled: saving }}
              disabled={saving} onPress={() => { void persist(previous => previous.map(event => event.id === item.id ? { ...event, completed: !event.completed } : event)); }}
              style={styles.checkTarget}>
              <View style={[styles.checkbox, { borderColor: item.completed ? colors.accent : colors.muted, backgroundColor: item.completed ? colors.accent : 'transparent', borderRadius: Platform.OS === 'ios' ? 14 : 5 }]}>
                {item.completed && <Text style={{ color: colors.background, fontSize: 16, fontWeight: '700' }}>✓</Text>}
              </View>
            </Pressable>
            <Pressable accessibilityRole="button" accessibilityLabel={`Editar: ${item.title}`} onPress={() => openEditor(item)} style={styles.eventContent}>
              <Text style={[styles.eventTitle, { color: item.completed ? colors.muted : colors.text, textDecorationLine: item.completed ? 'line-through' : 'none' }]}>{item.title}</Text>
              {!!item.description && <Text numberOfLines={2} style={[styles.eventDescription, { color: colors.muted }]}>{item.description}</Text>}
            </Pressable>
          </View>} />}
      {deleted && <View accessibilityLiveRegion="polite" style={[styles.undo, { backgroundColor: colors.tint }]}>
        <Text style={[styles.grow, textColor]}>Evento eliminado</Text>
        <Action label="Deshacer" onPress={() => {
          void persist(previous => [deleted, ...previous]).then(saved => { if (saved) setDeleted(null); });
        }} colors={colors} disabled={saving} />
        <Pressable accessibilityRole="button" accessibilityLabel="Cerrar aviso" disabled={saving} onPress={dismissDeleted} style={styles.checkTarget}><Text style={textColor}>✕</Text></Pressable>
      </View>}
    </View>
    <Modal visible={editor !== null} animationType="slide" presentationStyle="pageSheet" onRequestClose={closeEditor}>
      <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.page}>
          <View style={styles.editorBar}>
            <Action label="Cancelar" onPress={closeEditor} colors={colors} disabled={saving || !!deviceWork} />
            <Action label={saving ? 'Guardando…' : deviceWork === 'location' ? 'Obteniendo ubicación…' : 'Guardar'}
              onPress={() => { void save(); }} colors={colors} primary
              disabled={saving || !!deviceWork || !title.trim() || (!editor?.event && !photo)} />
          </View>
          <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.editorBody}>
            <View style={styles.editorFields}>
              <Text accessibilityRole="header" style={[styles.title, textColor]}>{editor?.event ? 'Editar evento' : 'Nuevo evento'}</Text>
              <Text nativeID="event-title-label" style={[styles.label, textColor]}>Título</Text>
              <TextInput autoFocus accessibilityLabel="Título del evento" value={title} onChangeText={setTitle} maxLength={120}
                placeholder="¿Qué ocurre en la ciudad?" placeholderTextColor={colors.muted} returnKeyType="next"
                style={[styles.input, textColor, { borderColor: colors.line, backgroundColor: colors.surface }]} />
              <Text style={[styles.label, textColor]}>Descripción <Text style={{ color: colors.muted, fontWeight: '400' }}>(opcional)</Text></Text>
              <TextInput accessibilityLabel="Descripción del evento, opcional" value={description} onChangeText={setDescription} maxLength={2000} multiline textAlignVertical="top"
                placeholder="Añade detalles del evento" placeholderTextColor={colors.muted}
                style={[styles.input, styles.description, textColor, { borderColor: colors.line, backgroundColor: colors.surface }]} />
              <Text style={[styles.label, textColor]}>Foto del evento</Text>
              {preview && <Image accessibilityLabel="Foto del evento" source={{ uri: preview }} style={styles.photo} />}
              {!editor?.event && <Action label={deviceWork === 'camera' ? 'Abriendo cámara…' : photo ? 'Volver a tomar foto' : 'Tomar foto'}
                onPress={() => { void capturePhoto(); }} colors={colors} disabled={saving || !!deviceWork} />}
              <Text style={[styles.caption, { color: colors.muted }]}>
                {editor?.event
                  ? `Ubicación: ${editor.event.location.latitude.toFixed(5)}, ${editor.event.location.longitude.toFixed(5)}`
                  : 'La foto es obligatoria. La ubicación se registra al guardar.'}
              </Text>
              {!!message && <Text accessibilityRole="alert" style={{ color: colors.danger }}>{message}</Text>}
              {editor?.event && (deleting ? <View style={styles.editorFields}>
                <Text style={textColor}>¿Eliminar este evento? Podrás deshacerlo al volver a la lista.</Text>
                <Action label="Sí, eliminar evento" onPress={() => { void remove(); }} colors={colors} disabled={saving} />
                <Action label="Conservar evento" onPress={() => setDeleting(false)} colors={colors} disabled={saving} />
              </View> : <Pressable accessibilityRole="button" onPress={() => setDeleting(true)} disabled={saving} style={styles.deleteButton}>
                <Text style={[styles.buttonText, { color: colors.danger }]}>Eliminar evento</Text>
              </Pressable>)}
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </Modal>
  </SafeAreaView>;
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  page: { flex: 1, width: '100%', maxWidth: 680, alignSelf: 'center', paddingHorizontal: 24 },
  header: { paddingTop: 20, paddingBottom: 36, gap: 6 },
  brand: { fontSize: 22, fontWeight: '700', letterSpacing: -0.6 },
  caption: { fontSize: 15, lineHeight: 22 },
  heading: { flexDirection: 'row', alignItems: 'center', gap: 12, flexWrap: 'wrap', marginBottom: 24 },
  grow: { flexGrow: 1, flexShrink: 1 },
  title: { fontSize: 30, fontWeight: '700', letterSpacing: -0.8, marginBottom: 6 },
  button: { minHeight: 48, borderRadius: 12, paddingHorizontal: 18, paddingVertical: 13, justifyContent: 'center', alignItems: 'center' },
  buttonText: { fontSize: 15, fontWeight: '600' },
  search: { minHeight: 50, borderWidth: 1, borderRadius: 12, paddingHorizontal: 16, fontSize: 16 },
  filters: { flexDirection: 'row', borderBottomWidth: 1, marginTop: 16 },
  filter: { flex: 1, minHeight: 48, paddingVertical: 14, alignItems: 'center', borderBottomWidth: 2, borderBottomColor: 'transparent' },
  filterText: { fontSize: 14, fontWeight: '600' },
  list: { paddingBottom: 24 },
  row: { flexDirection: 'row', alignItems: 'center', borderBottomWidth: StyleSheet.hairlineWidth, paddingVertical: 8 },
  checkTarget: { minWidth: 48, minHeight: 48, justifyContent: 'center', alignItems: 'center' },
  checkbox: { width: 25, height: 25, borderWidth: 2, justifyContent: 'center', alignItems: 'center' },
  eventContent: { flex: 1, minHeight: 56, paddingVertical: 12, paddingLeft: 8, justifyContent: 'center', gap: 5 },
  eventTitle: { fontSize: 17, lineHeight: 25 },
  eventDescription: { fontSize: 14, lineHeight: 21 },
  emptyList: { flexGrow: 1, justifyContent: 'center' },
  empty: { paddingVertical: 48, gap: 14, alignItems: 'center' },
  emptyTitle: { fontSize: 21, fontWeight: '600', textAlign: 'center' },
  emptyText: { fontSize: 16, lineHeight: 24, textAlign: 'center', maxWidth: 300 },
  feedback: { paddingVertical: 12, fontSize: 15 },
  undo: { flexDirection: 'row', alignItems: 'center', padding: 8, borderRadius: 12, marginBottom: 12, gap: 4 },
  editorBar: { flexDirection: 'row', justifyContent: 'space-between', gap: 12, paddingVertical: 16 },
  editorBody: { paddingBottom: 32 },
  editorFields: { gap: 16, paddingTop: 16 },
  label: { fontSize: 15, fontWeight: '600' },
  input: { borderWidth: 1, borderRadius: 10, padding: 16, fontSize: 17, minHeight: 54 },
  description: { minHeight: 160, lineHeight: 25 },
  photo: { width: '100%', aspectRatio: 4 / 3, borderRadius: 12, resizeMode: 'contain' },
  deleteButton: { minHeight: 48, alignItems: 'center', justifyContent: 'center', marginTop: 16 },
});
