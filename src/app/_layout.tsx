import { RewardLayer } from "../components/Rewards";
import { useFeedback, FeedbackProvider } from "../components/FeedbackProvider";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { WebOffline } from "../components/WebOffline";
import { GameProvider } from "../game/store";
export default function Layout() {
  return (
    <GameProvider>
      <FeedbackProvider>
        <WebOffline />
        <StatusBar style="dark" />
        <Navigation />
        <RewardLayer />
      </FeedbackProvider>
    </GameProvider>
  );
}
function Navigation() {
  const { reduced } = useFeedback();
  return (
    <Stack
      screenOptions={{
        animation: reduced ? "none" : "slide_from_right",
        headerStyle: { backgroundColor: "#f5f1fc" },
        headerTintColor: "#124e45",
        headerShadowVisible: false,
        headerBackButtonDisplayMode: "minimal",
        contentStyle: { backgroundColor: "#f5f1fc" },
        title: "¡Hola, Amigos!",
      }}
    />
  );
}
