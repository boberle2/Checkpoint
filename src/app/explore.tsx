
import { useState } from 'react';
import {
  FlatList,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

const games = [
  {
    id: '1',
    title: 'Pikmin 2',
    platform: 'Nintendo GameCube',
    year: 2004,
    genre: 'Strategy',
  },
  {
    id: '2',
    title: 'Pokemon Emerald',
    platform: 'Game Boy Advance',
    year: 2004,
    genre: 'RPG',
  },
  {
    id: '3',
    title: 'Stardew Valley',
    platform: 'PC',
    year: 2016,
    genre: 'Simulation',
  },
  {
    id: '4',
    title: 'The Legend of Zelda: Breath of the Wild',
    platform: 'Nintendo Switch',
    year: 2017,
    genre: 'Adventure',
  },
];

export default function DiscoverScreen() {
  const [searchText, setSearchText] = useState('');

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

      <FlatList
        data={filteredGames}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.gameRow}>
            <Text style={styles.gameTitle}>{item.title}</Text>
            <Text style={styles.gameDetails}>
              {item.platform} · {item.year} · {item.genre}
            </Text>
          </View>
        )}
        ListEmptyComponent={
          <Text style={styles.emptyMessage}>
            No games found.
          </Text>
        }
      />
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
