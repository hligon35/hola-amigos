import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View } from 'react-native';

export default function App() {
  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.title}>¡Hola, Amigos!</Text>
        <Text style={styles.subtitle}>Welcome to Critter Cove</Text>
        <Text style={styles.body}>Learn Spanish. Help new friends. Build your sanctuary.</Text>
        <Text style={styles.note}>Adventure coming soon — app foundation initialized.</Text>
      </View>
      <StatusBar style="dark" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#effaf6', justifyContent: 'center', padding: 24 },
  card: { width: '100%', maxWidth: 640, alignSelf: 'center', gap: 20 },
  title: { fontSize: 38, fontWeight: '800', color: '#175c52' },
  subtitle: { fontSize: 24, fontWeight: '600', color: '#234b45' },
  body: { fontSize: 20, lineHeight: 30, color: '#234b45' },
  note: { fontSize: 16, lineHeight: 24, color: '#526c67' },
});
