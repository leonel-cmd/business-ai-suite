import { Stack } from "expo-router";

export default function Layout() {
  return (
    <Stack
      screenOptions={{
        headerStyle: {
          backgroundColor: "#050810",
        },
        headerTintColor: "#ffffff",
        contentStyle: {
          backgroundColor: "#050810",
        },
      }}
    />
  );
}
