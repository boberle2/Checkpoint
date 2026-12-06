import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import {
  Alert,
  FlatList,
  Keyboard,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

const API_URL = 'http://192.168.0.41:3000';

const statuses = [
  'Want to Play',
  'Playing',
  'Owned',
  'Completed',
];

type LibraryEntry = {
  user_game_id: number;
  status: string;
  hours_played: number;
  user_rating: number | null;
  notes: string | null;
  game: {
    game_id: number;
    title: string;
    release_year: number;
    genre: {
      genre_name: string;
    };
    platform: {
      platform_name: string;
    };
  };
};

export default function LibraryScreen() {
  const [library, setLibrary] = useState<LibraryEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [selectedEntry, setSelectedEntry] = useState<LibraryEntry | null>(null);
  const [status, setStatus] = useState('Want to Play');
  const [hoursPlayed, setHoursPlayed] = useState('0');
  const [userRating, setUserRating] = useState('');
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [editError, setEditError] = useState('');

  useFocusEffect(
    useCallback(() => {
      async function fetchLibrary() {
        try {
          setLoading(true);
          setError('');

          const response = await fetch(`${API_URL}/library`);

          if (!response.ok) {
            throw new Error('Failed to retrieve library.');
          }

          const data: LibraryEntry[] = await response.json();
          setLibrary(data);
        } catch (err) {
          setError('Could not load your library.');
          console.error(err);
        } finally {
          setLoading(false);
        }
      }

      fetchLibrary();
    }, [])
  );

  function openEditor(entry: LibraryEntry) {
    setSelectedEntry(entry);
    setStatus(entry.status);
    setHoursPlayed(String(entry.hours_played));
    setUserRating(
      entry.user_rating === null ? '' : String(entry.user_rating)
    );
    setNotes(entry.notes ?? '');
    setEditError('');
  }

  function closeEditor() {
    Keyboard.dismiss();
    setSelectedEntry(null);
  }

  async function saveChanges() {
    if (!selectedEntry) return;

    Keyboard.dismiss();

    const hours = Number(hoursPlayed);
    const rating = userRating.trim() === '' ? null : Number(userRating);

    if (
      hoursPlayed.trim() === '' ||
      !Number.isFinite(hours) ||
      hours < 0
    ) {
      setEditError('Enter hours played as a number of 0 or greater.');
      return;
    }

    if (
      rating !== null &&
      (!Number.isFinite(rating) || rating < 0 || rating > 10)
    ) {
      setEditError('Enter a rating from 0 to 10, or leave it blank.');
      return;
    }

    setSaving(true);
    setEditError('');

    try {
      const response = await fetch(
        `${API_URL}/library/${selectedEntry.user_game_id}`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            status,
            hours_played: hours,
            user_rating: rating,
            notes,
          }),
        }
      );

      if (!response.ok) {
        const result = await response.json();
        throw new Error(result.message || 'Could not save changes.');
      }

      setLibrary((currentLibrary) =>
        currentLibrary.map((entry) =>
          entry.user_game_id === selectedEntry.user_game_id
            ? {
                ...entry,
                status,
                hours_played: hours,
                user_rating: rating,
                notes,
              }
            : entry
        )
      );

      setSelectedEntry(null);
    } catch (err) {
      setEditError(
        err instanceof Error ? err.message : 'Could not save changes.'
      );
      console.error(err);
    } finally {
      setSaving(false);
    }
  }

  async function removeGame() {
  if (!selectedEntry) return;

  Keyboard.dismiss();
  setSaving(true);
  setEditError('');

  try {
    const response = await fetch(
      `${API_URL}/library/${selectedEntry.user_game_id}`,
      {
        method: 'DELETE',
      }
    );

    if (!response.ok) {
      const result = await response.json();
      throw new Error(result.message || 'Could not remove game.');
    }

    setLibrary((currentLibrary) =>
      currentLibrary.filter(
        (entry) => entry.user_game_id !== selectedEntry.user_game_id
      )
    );

    setSelectedEntry(null);
  } catch (err) {
    setEditError(
      err instanceof Error ? err.message : 'Could not remove game.'
    );
    console.error(err);
  } finally {
    setSaving(false);
  }
}

  return (
    <View style={styles.container}>
      <Text style={styles.title}>My Library</Text>
      <Text style={styles.subtitle}>
        Your saved games and progress.
      </Text>

      {loading ? (
        <Text style={styles.message}>Loading library...</Text>
      ) : error ? (
        <Text style={styles.message}>{error}</Text>
      ) : (
        <FlatList
          data={library}
          keyExtractor={(item) => item.user_game_id.toString()}
          renderItem={({ item }) => (
            <Pressable
              style={styles.gameRow}
              onPress={() => openEditor(item)}
            >
              <Text style={styles.gameTitle}>{item.game.title}</Text>
              <Text style={styles.gameDetails}>
                {item.game.platform.platform_name} · {item.game.release_year}
              </Text>
              <Text style={styles.gameStatus}>{item.status}</Text>
              <Text style={styles.editHint}>Tap to edit</Text>
            </Pressable>
          )}
          ListEmptyComponent={
            <Text style={styles.message}>
              Your library is empty. Add some games from Discover!
            </Text>
          }
        />
      )}

      <Modal
        visible={selectedEntry !== null}
        transparent
        animationType="fade"
        onRequestClose={closeEditor}
      >
        <KeyboardAvoidingView
          style={styles.modalBackground}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
          <Pressable
            style={styles.modalOutside}
            onPress={Keyboard.dismiss}
          />

          <View style={styles.modalContent}>
            <ScrollView
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
            >
              <Text style={styles.modalTitle}>Edit Game</Text>
              <Text style={styles.selectedGameTitle}>
                {selectedEntry?.game.title}
              </Text>

              <Text style={styles.label}>Status</Text>
              <View style={styles.statusOptions}>
                {statuses.map((option) => (
                  <Pressable
                    key={option}
                    style={[
                      styles.statusOption,
                      status === option && styles.selectedStatusOption,
                    ]}
                    onPress={() => setStatus(option)}
                  >
                    <Text style={styles.statusOptionText}>{option}</Text>
                  </Pressable>
                ))}
              </View>

              <Text style={styles.label}>Hours played</Text>
              <TextInput
                style={styles.input}
                value={hoursPlayed}
                onChangeText={setHoursPlayed}
                keyboardType="decimal-pad"
                placeholder="0"
                placeholderTextColor="#C5AB93"
              />

              <Text style={styles.label}>
                Personal rating (0–10, optional)
              </Text>
              <TextInput
                style={styles.input}
                value={userRating}
                onChangeText={setUserRating}
                keyboardType="decimal-pad"
                placeholder="Not rated"
                placeholderTextColor="#C5AB93"
              />

              <Text style={styles.label}>Notes</Text>
              <TextInput
                style={[styles.input, styles.notesInput]}
                value={notes}
                onChangeText={setNotes}
                placeholder="Add notes about this game..."
                placeholderTextColor="#C5AB93"
                multiline
              />

              {editError !== '' && (
                <Text style={styles.errorMessage}>{editError}</Text>
              )}

              <Pressable
                style={styles.saveButton}
                onPress={saveChanges}
                disabled={saving}
              >
                <Text style={styles.saveButtonText}>
                  {saving ? 'Saving...' : 'Save Changes'}
                </Text>
              </Pressable>

              <Pressable
                style={styles.removeButton}
                onPress={() => {
                  Alert.alert(
                    'Remove Game',
                    `Are you sure you want to remove ${selectedEntry?.game.title} from your library?`,
                    [
                      {
                        text: 'Cancel',
                        style: 'cancel',
                      },
                      {
                        text: 'Remove',
                        style: 'destructive',
                        onPress: removeGame,
                      },
                    ]
                  );
                }}
                disabled={saving}
              >
                <Text style={styles.removeButtonText}>
                  {saving ? 'Removing...' : 'Remove from Library'}
                </Text>
              </Pressable>

              <Pressable
                style={styles.cancelButton}
                onPress={closeEditor}
                disabled={saving}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </Pressable>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#24150F',
    padding: 24,
    paddingTop: 70,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#F1E4D6',
  },
  subtitle: {
    fontSize: 16,
    color: '#C5AB93',
    marginTop: 8,
    marginBottom: 24,
  },
  gameRow: {
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#4A3428',
  },
  gameTitle: {
    fontSize: 17,
    fontWeight: '600',
    color: '#F1E4D6',
  },
  gameDetails: {
    fontSize: 13,
    color: '#C5AB93',
    marginTop: 6,
  },
  gameStatus: {
    fontSize: 13,
    color: '#9CCB75',
    marginTop: 6,
  },
  editHint: {
    fontSize: 12,
    color: '#C5AB93',
    marginTop: 6,
  },
  message: {
    color: '#C5AB93',
    textAlign: 'center',
    marginTop: 24,
  },
  modalBackground: {
    flex: 1,
    backgroundColor: 'rgba(36, 21, 15, 0.7)',
    justifyContent: 'center',
    padding: 20,
  },
  modalOutside: {
    ...StyleSheet.absoluteFill,
  },
  modalContent: {
    backgroundColor: '#3A261D',
    padding: 20,
    borderRadius: 10,
    maxHeight: '90%',
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#F1E4D6',
  },
  selectedGameTitle: {
    color: '#C5AB93',
    fontSize: 16,
    marginTop: 6,
    marginBottom: 18,
  },
  label: {
    color: '#F1E4D6',
    fontSize: 14,
    marginTop: 12,
    marginBottom: 8,
  },
  statusOptions: {
    gap: 8,
  },
  statusOption: {
    padding: 10,
    borderRadius: 6,
    backgroundColor: '#4A3428',
  },
  selectedStatusOption: {
    backgroundColor: '#426C4F',
  },
  statusOptionText: {
    color: '#F1E4D6',
    fontSize: 14,
  },
  input: {
    backgroundColor: '#4A3428',
    color: '#F1E4D6',
    padding: 12,
    borderRadius: 6,
    fontSize: 15,
  },
  notesInput: {
    minHeight: 70,
    textAlignVertical: 'top',
  },
  errorMessage: {
    color: '#C5AB93',
    marginTop: 12,
  },
  saveButton: {
    backgroundColor: '#9CCB75',
    padding: 14,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 8,
  },
  saveButtonText: {
    color: '#24150F',
    fontWeight: 'bold',
  },
  cancelButton: {
    padding: 12,
    alignItems: 'center',
  },
  cancelButtonText: {
    color: '#C5AB93',
  },
  removeButton: {
    padding: 14,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 8,
    borderWidth: 1,
    borderColor: '#4A3428',
  },
  removeButtonText: {
    color: '#C5AB93',
    fontWeight: '600',
  },
});