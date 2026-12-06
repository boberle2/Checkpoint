import { PressStart2P_400Regular } from '@expo-google-fonts/press-start-2p';
import { FontAwesome5 } from '@expo/vector-icons';
import { useFonts } from 'expo-font';
import { Image } from 'expo-image';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View
} from 'react-native';

import { gameImages } from '../constants/gameImages';

const API_URL = 'http://192.168.0.41:3000';

type LibraryEntry = {
  user_game_id: number;
  status: string;
  game: {
    game_id: number;
    title: string;
    release_year: number;
    image_filename: string | null;
    platform: {
      platform_name: string;
    };
  };
};

export default function HomeScreen() {
  const [library, setLibrary] = useState<LibraryEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [fontsLoaded] = useFonts({
    PressStart2P_400Regular,
  });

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

  if (!fontsLoaded) {
    return null;
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <Text style={styles.title}>Checkpoint</Text>
      <Text style={styles.subtitle}>
        Keep track of your gaming journey
      </Text>

    <View style={styles.summary}>
      <View>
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

      <FontAwesome5
        name="gamepad"
        size={60}
        color="#4A3428"
        style={styles.gamepadIcon}
      />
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
                <Text style={styles.gameDetails}>
                  {item.game.platform.platform_name} · {item.game.release_year} · {item.status}
                </Text>
              </View>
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
    backgroundColor: '#24150F',
  },
  content: {
    padding: 24,
    paddingTop: 70,
    paddingBottom: 24,
  },
  title: {
    fontSize: 32,
    fontFamily:'PressStart2P_400Regular',
    color: '#9CCB75',
    textAlign: 'center',
    marginTop: 10,
  },
  subtitle: {
    fontSize: 10,
    fontFamily:'PressStart2P_400Regular',
    color: '#4B7A59',
    textAlign: 'center',
    marginTop: 16,
    marginBottom: 28,
  },
  summary: {
    backgroundColor: '#3A261D',
    padding: 20,
    borderRadius: 8,
    marginBottom: 28,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  gamepadIcon: {
    marginRight: 6,
  },
  summaryLabel: {
    fontSize: 12,
    color: '#C5AB93',
    fontWeight: '600',
  },
  summaryCount: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#F1E4D6',
    marginTop: 6,
  },
  summaryDescription: {
    fontSize: 14,
    color: '#C5AB93',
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
    color: '#F1E4D6',
  },
  viewAll: {
    color: '#9CCB75',
    fontSize: 14,
  },
  gameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#4A3428',
  },
  gameImage: {
    width: 40,
    height: 54,
    borderRadius: 4,
  },
  gameInfo: {
    flex: 1,
  },
  gameTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#F1E4D6',
  },
  gameDetails: {
    fontSize: 13,
    color: '#C5AB93',
    marginTop: 6,
  },
  emptyMessage: {
    color: '#C5AB93',
    fontSize: 14,
    marginTop: 4,
  },
  primaryButton: {
    backgroundColor: '#9CCB75',
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 20,
  },
  buttonText: {
    color: '#24150F',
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
    color: '#C5AB93',
    fontWeight: '600',
    fontSize: 16,
  },
});
