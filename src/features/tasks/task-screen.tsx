import { useState } from 'react';
import { ActivityIndicator, FlatList, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StatusBar, StyleSheet, Text, TextInput, View } from 'react-native';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { SafeAreaView } from 'react-native-safe-area-context';
import { createTask, selectTasks, updateTask, type Task, type TaskFilter } from './task';
import { useTasks } from './use-tasks';

const light = { background: '#FAF9F6', surface: '#FFFFFF', text: '#252923', muted: '#646B62', line: '#DADDD5', accent: '#385D42', tint: '#E7EEE4', danger: '#A12E28' };
const dark: typeof light = { background: '#171B17', surface: '#222822', text: '#EFF2E9', muted: '#B0B9AB', line: '#424B40', accent: '#B4D3AC', tint: '#303F30', danger: '#FFB4AB' };
const filters: { value: TaskFilter; label: string }[] = [
  { value: 'all', label: 'Todas' }, { value: 'pending', label: 'Pendientes' }, { value: 'completed', label: 'Completadas' },
];

function generateTaskId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export default function TaskScreen() {
  const colors = useColorScheme() === 'dark' ? dark : light;
  const { tasks, loading, saving, error, reload, change } = useTasks();
  const [filter, setFilter] = useState<TaskFilter>('all');
  const [query, setQuery] = useState('');
  const [editor, setEditor] = useState<{ task?: Task } | null>(null);
  const [title, setTitle] = useState('');
  const [notes, setNotes] = useState('');
  const [message, setMessage] = useState('');
  const [deleting, setDeleting] = useState(false);
  const [deleted, setDeleted] = useState<Task | null>(null);
  const pending = tasks.filter(task => !task.completed).length;
  const visible = selectTasks(tasks, filter, query);
  const textColor = { color: colors.text };

  function openEditor(task?: Task) {
    setTitle(task?.title ?? '');
    setNotes(task?.notes ?? '');
    setMessage('');
    setDeleting(false);
    setEditor({ task });
  }
  function closeEditor() { if (!saving) { setEditor(null); setMessage(''); } }
  async function persist(transform: (previous: Task[]) => Task[]) {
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
    try {
      const task = editor?.task
        ? updateTask(editor.task, title, notes)
        : createTask(generateTaskId(), title, notes);
      if (await persist(previous => editor?.task ? previous.map(item => item.id === task.id ? task : item) : [task, ...previous])) setEditor(null);
    } catch (failure) { setMessage(failure instanceof Error ? failure.message : 'Revisa el título.'); }
  }
  async function remove() {
    const task = editor?.task;
    if (task && await persist(previous => previous.filter(item => item.id !== task.id))) {
      setDeleted(task);
      setEditor(null);
    }
  }
  function action(label: string, onPress: () => void, primary = false, disabled = false) {
    return <Pressable accessibilityRole="button" disabled={disabled} onPress={onPress}
      style={({ pressed }) => [styles.button, { backgroundColor: primary ? colors.accent : colors.tint, opacity: disabled ? 0.4 : pressed ? 0.7 : 1 }]}>
      <Text style={[styles.buttonText, { color: primary ? colors.background : colors.accent }]}>{label}</Text>
    </Pressable>;
  }

  return <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
    <StatusBar barStyle={colors === dark ? 'light-content' : 'dark-content'} />
    <View style={styles.page}>
      <View style={styles.header}>
        <Text accessibilityRole="header" style={[styles.brand, textColor]}>MisNotas</Text>
        <Text style={[styles.caption, { color: colors.muted }]}>Un lugar para tus pendientes.</Text>
      </View>
      <View style={styles.heading}>
        <View style={styles.grow}>
          <Text accessibilityRole="header" style={[styles.title, textColor]}>Mis tareas</Text>
          <Text style={[styles.caption, { color: colors.muted }]}>{loading ? 'Cargando tus tareas…' : `${pending} ${pending === 1 ? 'pendiente' : 'pendientes'}`}</Text>
        </View>
        {action('+ Nueva tarea', () => openEditor(), true, loading || !!error)}
      </View>
      <TextInput accessibilityLabel="Buscar tareas" placeholder="Buscar en tus tareas" placeholderTextColor={colors.muted}
        value={query} onChangeText={setQuery} returnKeyType="search" clearButtonMode="while-editing"
        style={[styles.search, textColor, { backgroundColor: colors.surface, borderColor: colors.line }]} />
      <View accessibilityRole="tablist" style={[styles.filters, { borderColor: colors.line }]}>
        {filters.map(item => <Pressable key={item.value} accessibilityRole="tab" accessibilityState={{ selected: filter === item.value }}
          onPress={() => setFilter(item.value)} style={[styles.filter, filter === item.value && { borderBottomColor: colors.accent }]}>
          <Text style={[styles.filterText, { color: filter === item.value ? colors.accent : colors.muted }]}>{item.label}</Text>
        </Pressable>)}
      </View>
      {!!message && !editor && <Text accessibilityRole="alert" style={[styles.feedback, { color: colors.danger }]}>{message}</Text>}
      {loading ? <ActivityIndicator color={colors.accent} style={styles.empty} accessibilityLabel="Cargando tareas" /> : error ?
        <View style={styles.empty}><Text accessibilityRole="alert" style={[styles.emptyText, textColor]}>{error}</Text>{action('Reintentar', () => { void reload(); })}</View> :
        <FlatList data={visible} keyExtractor={item => item.id} keyboardShouldPersistTaps="handled" contentContainerStyle={visible.length ? styles.list : styles.emptyList}
          ListEmptyComponent={<View style={styles.empty}>
            <Text style={[styles.emptyTitle, textColor]}>{query ? 'Sin coincidencias' : filter === 'completed' ? 'Aún no hay tareas completadas' : filter === 'pending' && tasks.length ? 'Todo al día' : 'Empieza por una tarea'}</Text>
            <Text style={[styles.emptyText, { color: colors.muted }]}>{query ? 'Prueba con otra palabra o cambia el filtro.' : tasks.length ? 'Tus tareas aparecerán aquí.' : 'Anota lo que quieres hacer. Lo demás puede esperar.'}</Text>
            {!tasks.length && !query && action('Crear mi primera tarea', () => openEditor())}
          </View>}
          renderItem={({ item }) => <View style={[styles.row, { borderBottomColor: colors.line }]}>
            <Pressable accessibilityRole="checkbox" accessibilityLabel={`Completar: ${item.title}`} accessibilityState={{ checked: item.completed, disabled: saving }}
              disabled={saving} onPress={() => { void persist(previous => previous.map(task => task.id === item.id ? { ...task, completed: !task.completed } : task)); }}
              style={styles.checkTarget}>
              <View style={[styles.checkbox, { borderColor: item.completed ? colors.accent : colors.muted, backgroundColor: item.completed ? colors.accent : 'transparent', borderRadius: Platform.OS === 'ios' ? 14 : 5 }]}>
                {item.completed && <Text style={{ color: colors.background, fontSize: 16, fontWeight: '700' }}>✓</Text>}
              </View>
            </Pressable>
            <Pressable accessibilityRole="button" accessibilityLabel={`Editar: ${item.title}`} onPress={() => openEditor(item)} style={styles.taskContent}>
              <Text style={[styles.taskTitle, { color: item.completed ? colors.muted : colors.text, textDecorationLine: item.completed ? 'line-through' : 'none' }]}>{item.title}</Text>
              {!!item.notes && <Text numberOfLines={2} style={[styles.taskNote, { color: colors.muted }]}>{item.notes}</Text>}
            </Pressable>
          </View>} />}
      {deleted && <View accessibilityLiveRegion="polite" style={[styles.undo, { backgroundColor: colors.tint }]}>
        <Text style={[styles.grow, textColor]}>Tarea eliminada</Text>
        {action('Deshacer', () => { void persist(previous => [deleted, ...previous]).then(saved => { if (saved) setDeleted(null); }); }, false, saving)}
        <Pressable accessibilityRole="button" accessibilityLabel="Cerrar aviso" onPress={() => setDeleted(null)} style={styles.checkTarget}><Text style={textColor}>✕</Text></Pressable>
      </View>}
    </View>
    <Modal visible={editor !== null} animationType="slide" presentationStyle="pageSheet" onRequestClose={closeEditor}>
      <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.page}>
          <View style={styles.editorBar}>
            {action('Cancelar', closeEditor, false, saving)}
            {action(saving ? 'Guardando…' : 'Guardar', () => { void save(); }, true, saving || !title.trim())}
          </View>
          <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.editorBody}>
            <View style={styles.editorFields}>
              <Text accessibilityRole="header" style={[styles.title, textColor]}>{editor?.task ? 'Editar tarea' : 'Nueva tarea'}</Text>
              <Text nativeID="task-title-label" style={[styles.label, textColor]}>Título</Text>
              <TextInput autoFocus accessibilityLabel="Título de la tarea" value={title} onChangeText={setTitle} maxLength={120}
                placeholder="¿Qué necesitas hacer?" placeholderTextColor={colors.muted} returnKeyType="next"
                style={[styles.input, textColor, { borderColor: colors.line, backgroundColor: colors.surface }]} />
              <Text style={[styles.label, textColor]}>Nota <Text style={{ color: colors.muted, fontWeight: '400' }}>(opcional)</Text></Text>
              <TextInput accessibilityLabel="Nota de la tarea, opcional" value={notes} onChangeText={setNotes} maxLength={2000} multiline textAlignVertical="top"
                placeholder="Añade los detalles que quieras recordar" placeholderTextColor={colors.muted}
                style={[styles.input, styles.notes, textColor, { borderColor: colors.line, backgroundColor: colors.surface }]} />
              {!!message && <Text accessibilityRole="alert" style={{ color: colors.danger }}>{message}</Text>}
              {editor?.task && (deleting ? <View style={styles.editorFields}>
                <Text style={textColor}>¿Eliminar esta tarea? Podrás deshacerlo al volver a la lista.</Text>
                {action('Sí, eliminar tarea', () => { void remove(); }, false, saving)}
                {action('Conservar tarea', () => setDeleting(false), false, saving)}
              </View> : <Pressable accessibilityRole="button" onPress={() => setDeleting(true)} disabled={saving} style={styles.deleteButton}>
                <Text style={[styles.buttonText, { color: colors.danger }]}>Eliminar tarea</Text>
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
  taskContent: { flex: 1, minHeight: 56, paddingVertical: 12, paddingLeft: 8, justifyContent: 'center', gap: 5 },
  taskTitle: { fontSize: 17, lineHeight: 25 },
  taskNote: { fontSize: 14, lineHeight: 21 },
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
  notes: { minHeight: 160, lineHeight: 25 },
  deleteButton: { minHeight: 48, alignItems: 'center', justifyContent: 'center', marginTop: 16 },
});
