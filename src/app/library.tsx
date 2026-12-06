import { useEffect, useState } from 'react';
import {
  FlatList,
  StyleSheet,
  Text,
  View,
} from 'react-native';

const API_URL = "http://192.168.0.41:3000";

type LibraryEntry = {
  user_game_id: number;
  status: string;
  hours_played: number;
  user_rating: number | null;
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

  useEffect(() => {
    async function fetchLibrary() {
      try {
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
  }, []);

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
            <View style={styles.gameRow}>
              <Text style={styles.gameTitle}>
                {item.game.title}
              </Text>

              <Text style={styles.gameDetails}>
                {item.game.platform.platform_name} · {item.game.release_year}
              </Text>

              <Text style={styles.gameStatus}>
                {item.status}
              </Text>
            </View>
          )}
          ListEmptyComponent={
            <Text style={styles.message}>
              Your library is empty. Add some games from Discover!
            </Text>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#121212',
    padding: 24,
    paddingTop: 70,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  subtitle: {
    fontSize: 16,
    color: '#AAAAAA',
    marginTop: 8,
    marginBottom: 24,
  },
  gameRow: {
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#333333',
  },
  gameTitle: {
    fontSize: 17,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  gameDetails: {
    fontSize: 13,
    color: '#AAAAAA',
    marginTop: 6,
  },
  gameStatus: {
    fontSize: 13,
    color: '#8295FF',
    marginTop: 6,
  },
  message: {
    color: '#AAAAAA',
    textAlign: 'center',
    marginTop: 24,
  },
});