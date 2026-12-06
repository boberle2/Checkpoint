
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View
} from 'react-native';

const API_URL = 'http://192.168.0.41:3000';

type LibraryEntry = {
  user_game_id: number;
  status: string;
  game: {
    game_id: number;
    title: string;
    release_year: number;
    platform: {
      platform_name: string;
    };
  };
};

export default function HomeScreen() {
  const [library, setLibrary] = useState<LibraryEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useFocusEffect(
    useCallback(() => {
      async function fetchLibrary() {
        try {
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

  const recentlyAdded = [...library]
    .sort((a, b) => b.user_game_id - a.user_game_id)
    .slice(0, 3);

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <Text style={styles.title}>Checkpoint</Text>
      <Text style={styles.subtitle}>
        Keep track of your gaming journey.
      </Text>

      <View style={styles.summary}>
        <Text style={styles.summaryLabel}>MY LIBRARY</Text>
        <Text style={styles.summaryCount}>
          {loading ? '...' : library.length}
        </Text>
        <Text style={styles.summaryDescription}>
          {library.length === 1
            ? 'Game in your collection'
            : 'Games in your collection'}
        </Text>
      </View>

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Recently Added</Text>
        <Pressable onPress={() => router.push('/library')}>
          <Text style={styles.viewAll}>View All</Text>
        </Pressable>
      </View>

      {loading ? (
        <Text style={styles.emptyMessage}>Loading games...</Text>
      ) : error ? (
        <Text style={styles.emptyMessage}>{error}</Text>
      ) : recentlyAdded.length === 0 ? (
        <Text style={styles.emptyMessage}>
          Your games will appear here once you add them.
        </Text>
      ) : (
        <View>
          {recentlyAdded.map((item) => (
            <View key={item.user_game_id} style={styles.gameRow}>
              <Text style={styles.gameTitle}>
                {item.game.title}
              </Text>
              <Text style={styles.gameDetails}>
                {item.game.platform.platform_name} · {item.status}
              </Text>
            </View>
          ))}
        </View>
      )}

      <Pressable
        style={styles.primaryButton}
        onPress={() => router.push('/explore')}
      >
        <Text style={styles.buttonText}>Browse Games</Text>
      </Pressable>

      <Pressable
        style={styles.secondaryButton}
        onPress={() => router.push('/library')}
      >
        <Text style={styles.secondaryButtonText}>View My Library</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#121212',
  },
  content: {
    padding: 24,
    paddingTop: 70,
    paddingBottom: 24,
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
    marginBottom: 28,
  },
  summary: {
    backgroundColor: '#252525',
    padding: 20,
    borderRadius: 8,
    marginBottom: 28,
  },
  summaryLabel: {
    fontSize: 12,
    color: '#AAAAAA',
    fontWeight: '600',
  },
  summaryCount: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginTop: 6,
  },
  summaryDescription: {
    fontSize: 14,
    color: '#AAAAAA',
    marginTop: 2,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  viewAll: {
    color: '#8295FF',
    fontSize: 14,
  },
  gameRow: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#333333',
  },
  gameTitle: {
    fontSize: 16,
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
    fontSize: 14,
    marginTop: 4,
  },
  primaryButton: {
    backgroundColor: '#5267D8',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 20,
  },
  buttonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 16,
  },
  secondaryButton: {
    padding: 14,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 4,
  },
  secondaryButtonText: {
    color: '#AAAAAA',
    fontWeight: '600',
    fontSize: 16,
  },
});
