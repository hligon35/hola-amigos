import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { WebOffline } from "../components/WebOffline";
import { GameProvider } from "../game/store";
export default function Layout() {
  return (
    <GameProvider>
      <WebOffline />
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: "#eff9f6" },
          headerTintColor: "#124e45",
          title: "¡Hola, Amigos!",
        }}
      />
    </GameProvider>
  );
}
