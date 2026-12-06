
import { Image } from 'expo-image';
import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Modal,
  Pressable,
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

type Game = {
  game_id: number;
  title: string;
  release_year: number;
  online_rating: number | null;
  image_filename: string | null;
  genre: {
    genre_name: string;
  };
  platform: {
    platform_name: string;
  };
};

export default function ExploreScreen() {
  const [games, setGames] = useState<Game[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedGame, setSelectedGame] = useState<Game | null>(null);
  const [selectedStatus, setSelectedStatus] = useState('Want to Play');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    async function fetchGames() {
      try {
        const response = await fetch(`${API_URL}/games`);

        if (!response.ok) {
          throw new Error('Could not load games.');
        }

        const data: Game[] = await response.json();
        setGames(data);
      } catch (err) {
        setError('Could not load the game catalog.');
        console.error(err);
      } finally {
        setLoading(false);
      }
    }

    fetchGames();
  }, []);

  useFocusEffect(
    useCallback(() => {
      setMessage('');
    }, [])
  );

  async function addToLibrary() {
    if (!selectedGame) return;

    setSaving(true);
    setMessage('');

    try {
      const response = await fetch(`${API_URL}/library`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          game_id: selectedGame.game_id,
          status: selectedStatus,
        }),
      });

      if (!response.ok) {
        const result = await response.json();

        if (response.status === 409) {
          setMessage('This game is already in your library.');
          setSelectedGame(null);
          return;
        }

        throw new Error(result.message || 'Could not add game.');
      }

      setMessage(`${selectedGame.title} added to your library!`);
      setSelectedGame(null);
    } catch (err) {
      setMessage(
        err instanceof Error ? err.message : 'Could not add game.'
      );
      setSelectedGame(null);
    } finally {
      setSaving(false);
    }
  }

  function openAddModal(game: Game) {
    setSelectedGame(game);
    setSelectedStatus('Want to Play');
  }

const filteredGames = games
  .filter((game) =>
    game.title.toLowerCase().includes(search.toLowerCase())
  )
  .sort((a, b) => a.title.localeCompare(b.title));

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Discover Games</Text>
      <Text style={styles.subtitle}>
        Browse and find games to add to your library.
      </Text>

      <TextInput
        style={styles.searchInput}
        value={search}
        onChangeText={setSearch}
        placeholder="Search games..."
        placeholderTextColor="#C5AB93"
      />

      {message !== '' && (
        <Text style={styles.message}>{message}</Text>
      )}

      {loading ? (
        <ActivityIndicator
          size="large"
          color="#9CCB75"
          style={styles.loading}
        />
      ) : error !== '' ? (
        <Text style={styles.message}>{error}</Text>
      ) : (
        <FlatList
          data={filteredGames}
          keyExtractor={(item) => item.game_id.toString()}
          renderItem={({ item }) => (
            <View style={styles.gameRow}>
              <Image
                source={
                  item.image_filename
                    ? gameImages[item.image_filename]
                    : undefined
                }
                style={styles.gameImage}
                contentFit="cover"
              />

              <View style={styles.gameInfo}>
                <Text style={styles.gameTitle}>{item.title}</Text>

                <Text style={styles.gameDetails}>
                  {item.platform.platform_name} · {item.release_year}
                </Text>

                <Text style={styles.gameDetails}>
                  {item.genre.genre_name}
                </Text>

                <Text style={styles.gameRating}>
                  {item.online_rating !== null
                    ? `Metacritic: ${item.online_rating}`
                    : 'Metacritic: N/A'}
                </Text>
              </View>

              <Pressable
                style={styles.addButton}
                onPress={() => openAddModal(item)}
              >
                <Text style={styles.addButtonText}>Add</Text>
              </Pressable>
            </View>
          )}
          ListEmptyComponent={
            <Text style={styles.message}>No games found.</Text>
          }
          contentContainerStyle={styles.list}
        />
      )}

      <Modal
        visible={selectedGame !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setSelectedGame(null)}
      >
        <View style={styles.modalBackground}>
          <Pressable
            style={styles.modalOutside}
            onPress={() => {
              if (!saving) setSelectedGame(null);
            }}
          />

          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Add to Library</Text>

            <Text style={styles.selectedGameTitle}>
              {selectedGame?.title}
            </Text>

            <Text style={styles.label}>Status</Text>

            <View style={styles.statusOptions}>
              {statuses.map((status) => (
                <Pressable
                  key={status}
                  style={[
                    styles.statusOption,
                    selectedStatus === status &&
                      styles.selectedStatusOption,
                  ]}
                  onPress={() => setSelectedStatus(status)}
                >
                  <Text style={styles.statusOptionText}>
                    {status}
                  </Text>
                </Pressable>
              ))}
            </View>

            <Pressable
              style={styles.addToLibraryButton}
              onPress={addToLibrary}
              disabled={saving}
            >
              <Text style={styles.addToLibraryButtonText}>
                {saving ? 'Adding...' : 'Add to Library'}
              </Text>
            </Pressable>

            <Pressable
              style={styles.cancelButton}
              onPress={() => setSelectedGame(null)}
              disabled={saving}
            >
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
    gameImage: {
    width: 65,
    height: 85,
    borderRadius: 5,
    backgroundColor: '#4A3428',
    marginRight: 14,
  },
  gameRating: {
    fontSize: 13,
    color: '#9CCB75',
    marginTop: 6,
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
    backgroundColor: '#4A3428',
    color: '#F1E4D6',
    padding: 12,
    borderRadius: 6,
    fontSize: 15,
    marginBottom: 16,
  },
  gameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#4A3428',
  },
  gameInfo: {
    flex: 1,
    marginRight: 12,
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
  addButton: {
    backgroundColor: '#9CCB75',
    paddingVertical: 9,
    paddingHorizontal: 16,
    borderRadius: 6,
  },
  addButtonText: {
    color: '#24150F',
    fontSize: 14,
    fontWeight: 'bold',
  },
  message: {
    color: '#C5AB93',
    textAlign: 'center',
    marginTop: 12,
    marginBottom: 24,
  },
  loading: {
    marginTop: 30,
  },
  list: {
    paddingBottom: 25,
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
  addToLibraryButton: {
    backgroundColor: '#9CCB75',
    padding: 14,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 18,
  },
  addToLibraryButtonText: {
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
});
