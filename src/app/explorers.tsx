import { Redirect } from "expo-router";

// Older links still reach the current entry flow.
export default function LegacyExplorers() {
  return <Redirect href="/" />;
}
