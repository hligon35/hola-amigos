import { ExplorerProvider } from "../components/ExplorerProvider";
import { CompanionProvider } from "../components/CompanionProvider";
import { RewardLayer } from "../components/Rewards";
import { useFeedback, FeedbackProvider } from "../components/FeedbackProvider";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { WebOffline } from "../components/WebOffline";
import { GameProvider } from "../game/store";
export default function Layout() {
  return (
    <GameProvider>
      <ExplorerProvider>
        <FeedbackProvider>
          <CompanionProvider>
          <WebOffline />
          <StatusBar style="dark" />
          <Navigation />
          <RewardLayer />
          </CompanionProvider>
        </FeedbackProvider>
      </ExplorerProvider>
    </GameProvider>
  );
}
function Navigation() {
  const { reduced } = useFeedback();
  return (
    <Stack
      screenOptions={{
        animation: reduced ? "none" : "slide_from_right",
        headerShown: false,
        contentStyle: { backgroundColor: "#faf8f3" },
        title: "HolaVerse",
      }}
    />
  );
}

