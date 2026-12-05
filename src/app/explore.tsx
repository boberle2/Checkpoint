
import { useEffect, useState } from 'react';
import {
  FlatList,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

const API_URL = "http://192.168.0.41:3000";

// Describes the structure of a game returned by the API
type Game = {
  game_id: number;
  title: string;
  release_year: number;
  online_rating: number | null;
  genre: {
    genre_id: number;
    genre_name: string;
  };
  platform: {
    platform_id: number;
    platform_name: string;
  };
};

export default function DiscoverScreen() {
  const [searchText, setSearchText] = useState('');
  const [games, setGames] = useState<Game[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Retrieve games from the backend
  useEffect(() => {
    async function fetchGames() {
      try {
        const response = await fetch(`${API_URL}/games`);

        if (!response.ok) {
          throw new Error('Failed to retrieve games.');
        }

        const data: Game[] = await response.json();
        setGames(data);
      } catch (err) {
        setError('Could not load games. Please try again.');
        console.error(err);
      } finally {
        setLoading(false);
      }
    }

    fetchGames();
  }, []);

  // Filter games based on the search input
  const filteredGames = games.filter((game) =>
    game.title.toLowerCase().includes(searchText.toLowerCase())
  );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Discover</Text>
      <Text style={styles.subtitle}>
        Browse and find games to add to your library.
      </Text>

      <TextInput
        style={styles.searchInput}
        placeholder="Search games..."
        placeholderTextColor="#888888"
        value={searchText}
        onChangeText={setSearchText}
      />

      {loading ? (
        <Text style={styles.emptyMessage}>Loading games...</Text>
      ) : error ? (
        <Text style={styles.emptyMessage}>{error}</Text>
      ) : (
        <FlatList
          data={filteredGames}
          keyExtractor={(item) => item.game_id.toString()}
          renderItem={({ item }) => (
            <View style={styles.gameRow}>
              <Text style={styles.gameTitle}>{item.title}</Text>
              <Text style={styles.gameDetails}>
                {item.platform.platform_name} · {item.release_year} · {item.genre.genre_name}
              </Text>
            </View>
          )}
          ListEmptyComponent={
            <Text style={styles.emptyMessage}>
              No games found.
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
  searchInput: {
    backgroundColor: '#252525',
    color: '#FFFFFF',
    padding: 14,
    borderRadius: 8,
    fontSize: 16,
    marginBottom: 16,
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
  emptyMessage: {
    color: '#AAAAAA',
    textAlign: 'center',
    marginTop: 24,
  },
});
