
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

export default function HomeScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Checkpoint</Text>
      <Text style={styles.subtitle}>
        Keep track of your gaming journey.
      </Text>

      <TextInput
        style={styles.searchInput}
        placeholder="Search games..."
      />

      <Text style={styles.sectionTitle}>Recently Added</Text>
      <Text style={styles.emptyMessage}>
        Your games will appear here.
      </Text>

      <Pressable style={styles.libraryButton}>
        <Text style={styles.buttonText}>View My Library</Text>
      </Pressable>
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
    marginBottom: 28,
  },
  searchInput: {
    backgroundColor: '#252525',
    color: '#FFFFFF',
    padding: 14,
    borderRadius: 10,
    fontSize: 16,
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 12,
  },
  emptyMessage: {
    color: '#AAAAAA',
    fontSize: 14,
  },
  libraryButton: {
    backgroundColor: '#5267D8',
    padding: 16,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 28,
  },
  buttonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 16,
  },
});
