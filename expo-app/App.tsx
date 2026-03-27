import { useState } from "react";
import { NavigationContainer } from "@react-navigation/native";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { StyleSheet } from "react-native";
import AuthScreen from "./src/screens/AuthScreen";
import MainNavigator from "./src/navigation/MainNavigator";
import { useQuery } from "@tanstack/react-query";
import { apiGet } from "./src/api/client";
import { colors } from "./src/theme";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 30000,
    },
  },
});

function AppContent() {
  const [authed, setAuthed] = useState(false);

  const { data: user, isLoading } = useQuery({
    queryKey: ["/api/user"],
    queryFn: () => apiGet<any>("/api/user"),
    retry: false,
  });

  const isLoggedIn = authed || !!user;

  if (isLoading) return null;

  return (
    <NavigationContainer>
      <StatusBar style="light" backgroundColor={colors.bg} />
      {isLoggedIn ? (
        <MainNavigator />
      ) : (
        <AuthScreen onAuthSuccess={() => setAuthed(true)} />
      )}
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <GestureHandlerRootView style={styles.flex}>
      <SafeAreaProvider>
        <QueryClientProvider client={queryClient}>
          <AppContent />
        </QueryClientProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.bg },
});
