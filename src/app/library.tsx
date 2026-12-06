import { Image } from 'expo-image';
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
import { gameImages } from '../constants/gameImages';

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
    image_filename: string | null;
    genre: {
      genre_name: string;
    };
    platform: {
      platform_name: string;
    };
  };
};

export default function LibraryScreen() {
  const [search, setSearch] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [selectedGenre, setSelectedGenre] = useState('All');
  const [selectedPlatform, setSelectedPlatform] = useState('All');
  const [selectedSort, setSelectedSort] = useState('Title (A-Z)');

  const [openFilter, setOpenFilter] = useState<
    'status' | 'genre' | 'platform' | 'sort' | null
  >(null);
  const [library, setLibrary] = useState<LibraryEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [selectedEntry, setSelectedEntry] = useState<LibraryEntry | null>(
    null
  );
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

      const genres = ['All', ...new Set(
      library.map((entry) => entry.game.genre.genre_name)
    )].sort((a, b) =>
      a === 'All' ? -1 : b === 'All' ? 1 : a.localeCompare(b)
    );

    const platforms = ['All', ...new Set(
      library.map((entry) => entry.game.platform.platform_name)
    )].sort((a, b) =>
      a === 'All' ? -1 : b === 'All' ? 1 : a.localeCompare(b)
    );

    const sortOptions = [
      'Title (A-Z)',
      'Release Year (Newest)',
      'Personal Rating (Highest)',
      'Hours Played (Most)',
    ];

    const filteredLibrary = [...library]
      .filter((entry) =>
        entry.game.title.toLowerCase().includes(search.toLowerCase())
      )
      .filter((entry) =>
        selectedStatus === 'All' || entry.status === selectedStatus
      )
      .filter((entry) =>
        selectedGenre === 'All' ||
        entry.game.genre.genre_name === selectedGenre
      )
      .filter((entry) =>
        selectedPlatform === 'All' ||
        entry.game.platform.platform_name === selectedPlatform
      )
      .sort((a, b) => {
        switch (selectedSort) {
          case 'Release Year (Newest)':
            return b.game.release_year - a.game.release_year;

          case 'Personal Rating (Highest)':
            return (b.user_rating ?? -1) - (a.user_rating ?? -1);

          case 'Hours Played (Most)':
            return b.hours_played - a.hours_played;

          case 'Title (A-Z)':
          default:
            return a.game.title.localeCompare(b.game.title);
        }
      });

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
  <>
    <TextInput
      style={styles.searchInput}
      value={search}
      onChangeText={setSearch}
      placeholder="Search games..."
      placeholderTextColor="#C5AB93"
    />

    <View style={styles.filterSection}>
      <View style={styles.filterHeader}>
        <Text style={styles.filterLabel}>FILTER BY</Text>

        <Pressable
          onPress={() => {
            setSelectedStatus('All');
            setSelectedGenre('All');
            setSelectedPlatform('All');
            setSelectedSort('Title (A-Z)');
            setOpenFilter(null);
          }}
        >
          <Text style={styles.clearFilters}>Clear all</Text>
        </Pressable>
      </View>

      <View style={styles.filterButtons}>
        {([
          { key: 'status', label: 'Status', value: selectedStatus },
          { key: 'genre', label: 'Genre', value: selectedGenre },
          { key: 'platform', label: 'Platform', value: selectedPlatform },
          { key: 'sort', label: 'Sort', value: selectedSort },
        ] as const).map((filter) => (
          <Pressable
            key={filter.key}
            style={[
              styles.filterButton,
              openFilter === filter.key && styles.activeFilterButton,
            ]}
            onPress={() =>
              setOpenFilter(
                openFilter === filter.key ? null : filter.key
              )
            }
          >
            <Text style={styles.filterButtonText} numberOfLines={1}>
              {filter.label}: {filter.value}
            </Text>

            <Text style={styles.filterArrow}>
              {openFilter === filter.key ? '▲' : '▼'}
            </Text>
          </Pressable>
        ))}
      </View>

      {openFilter !== null && (
        <ScrollView
          style={styles.filterOptions}
          nestedScrollEnabled={true}
          showsVerticalScrollIndicator={true}
          keyboardShouldPersistTaps="handled"
        >
          {(openFilter === 'status'
            ? ['All', ...statuses]
            : openFilter === 'genre'
              ? genres
              : openFilter === 'platform'
                ? platforms
                : sortOptions
          ).map((option) => {
            const selected =
              openFilter === 'status'
                ? selectedStatus
                : openFilter === 'genre'
                  ? selectedGenre
                  : openFilter === 'platform'
                    ? selectedPlatform
                    : selectedSort;

            return (
              <Pressable
                key={option}
                style={[
                  styles.filterOption,
                  selected === option && styles.selectedFilterOption,
                ]}
                onPress={() => {
                  if (openFilter === 'status') {
                    setSelectedStatus(option);
                  } else if (openFilter === 'genre') {
                    setSelectedGenre(option);
                  } else if (openFilter === 'platform') {
                    setSelectedPlatform(option);
                  } else {
                    setSelectedSort(option);
                  }

                  setOpenFilter(null);
                }}
              >
                <Text style={styles.filterOptionText}>
                  {option}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      )}
    </View>

    <FlatList
      data={filteredLibrary}
      keyExtractor={(item) => item.user_game_id.toString()}
      renderItem={({ item }) => {
        const ratingText =
          item.user_rating !== null && item.user_rating !== 0
            ? `${item.user_rating}/10`
            : '';

        const playtimeText =
          item.hours_played === 0
            ? 'No recorded playtime'
            : `${item.hours_played} hrs played`;

        return (
          <Pressable
            style={styles.gameRow}
            onPress={() => openEditor(item)}
          >
            <Image
              source={
                item.game.image_filename
                  ? gameImages[item.game.image_filename]
                  : undefined
              }
              style={styles.gameImage}
              contentFit="cover"
            />

            <View style={styles.gameInfo}>
              <Text style={styles.gameTitle}>
                {item.game.title}
              </Text>

              <Text style={styles.gameMeta}>
                {ratingText ? `${ratingText} · ` : ''}
                {playtimeText}
              </Text>

              <Text style={styles.gameDetails}>
                {item.game.platform.platform_name} ·{' '}
                {item.game.release_year} ·{' '}
                {item.game.genre.genre_name}
              </Text>
            </View>

            <Text style={styles.gameStatus}>
              {item.status}
            </Text>
          </Pressable>
        );
      }}
      ListEmptyComponent={
        <Text style={styles.message}>
          {library.length === 0
            ? 'Your library is empty. Add some games from Discover!'
            : 'No games match your selected filters.'}
        </Text>
      }
    />
  </>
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
    filterSection: {
    marginBottom: 16,
  },
  filterHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  filterLabel: {
    color: '#C5AB93',
    fontSize: 12,
    fontWeight: '600',
  },
  clearFilters: {
    color: '#9CCB75',
    fontSize: 13,
  },
  filterButtons: {
    flexDirection: 'row',
    gap: 5,
  },
  filterButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#3A261D',
    padding: 8,
    borderRadius: 6,
  },
  activeFilterButton: {
    backgroundColor: '#426C4F',
  },
  filterButtonText: {
    color: '#F1E4D6',
    fontSize: 11,
    flexShrink: 1,
  },
  filterArrow: {
    color: '#F1E4D6',
    fontSize: 9,
    marginLeft: 2,
  },
  filterOptions: {
    backgroundColor: '#3A261D',
    borderRadius: 6,
    marginTop: 6,
    maxHeight: 180,
    flexGrow: 0,
  },
  filterOption: {
    padding: 11,
    borderBottomWidth: 1,
    borderBottomColor: '#4A3428',
  },
  selectedFilterOption: {
    backgroundColor: '#426C4F',
  },
  filterOptionText: {
    color: '#F1E4D6',
    fontSize: 14,
  },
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
  searchInput: {
    backgroundColor: '#3A261D',
    color: '#F1E4D6',
    padding: 12,
    borderRadius: 6,
    fontSize: 15,
    marginBottom: 16,
  },
  gameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#3A261D',
    borderRadius: 10,
    padding: 12,
    marginBottom: 12,
  },
  gameImage: {
    width: 52,
    height: 68,
    borderRadius: 6,
  },
  gameInfo: {
    flex: 1,
    gap: 4,
  },
  gameTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#F1E4D6',
  },
  gameMeta: {
    fontSize: 13,
    color: '#9CCB75',
  },
  gameDetails: {
    fontSize: 12,
    color: '#C5AB93',
  },
  gameStatus: {
    fontSize: 14,
    fontWeight: '600',
    color: '#9CCB75',
    textAlign: 'right',
    flexShrink: 0,
    maxWidth: 95,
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
    backgroundColor: '#4A3428',
    padding: 14,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 8,
    borderWidth: 1,
    borderColor: '#C5AB93',
  },
  removeButtonText: {
    color: '#C5AB93',
    fontWeight: '600',
  },
});