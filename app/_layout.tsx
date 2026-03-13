import "@/global.css";
import { ThemeProvider, useTheme } from "@/hooks/useTheme";
import {
  ClerkLoaded,
  ClerkProvider,
  useAuth,
  useUser,
} from "@clerk/clerk-expo";
import { ConvexProviderWithAuth, ConvexReactClient } from "convex/react";
import { Slot, useRouter, useSegments } from "expo-router";
import * as SecureStore from "expo-secure-store";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { vars } from "nativewind";
import { useCallback, useEffect, useMemo } from "react";
import { View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";

export { ErrorBoundary } from "expo-router";

const clerkPublishableKey = process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY!;
const convexUrl = process.env.EXPO_PUBLIC_CONVEX_URL!;

const convex = new ConvexReactClient(convexUrl);

const tokenCache = {
  async getToken(key: string) {
    try {
      return await SecureStore.getItemAsync(key);
    } catch {
      return null;
    }
  },
  async saveToken(key: string, value: string) {
    try {
      await SecureStore.setItemAsync(key, value);
    } catch {
      // silently fail
    }
  },
};

SplashScreen.preventAutoHideAsync();

/**
 * Custom hook that wraps Clerk's useAuth to explicitly request the "convex"
 * JWT template. ConvexProviderWithClerk doesn't pass the template name,
 * causing Clerk to return a default session token without aud:"convex".
 */
function useAuthForConvex() {
  const { isLoaded, isSignedIn, getToken } = useAuth();

  const fetchAccessToken = useCallback(
    async ({ forceRefreshToken }: { forceRefreshToken: boolean }) => {
      try {
        const token = await getToken({
          template: "convex",
          skipCache: forceRefreshToken,
        });
        return token ?? null;
      } catch {
        return null;
      }
    },
    [getToken],
  );

  return useMemo(
    () => ({
      isLoading: !isLoaded,
      isAuthenticated: isSignedIn ?? false,
      fetchAccessToken,
    }),
    [isLoaded, isSignedIn, fetchAccessToken],
  );
}

function AuthGate() {
  const { isLoaded, isSignedIn } = useAuth();
  const { user } = useUser();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    if (!isLoaded) return;
    SplashScreen.hideAsync();

    if (isSignedIn && user) {
      console.log("✅ Authenticated user:", {
        id: user.id,
        email: user.primaryEmailAddress?.emailAddress,
        name: user.fullName,
      });
    }

    const inAuthGroup = segments[0] === "(auth)";

    if (!isSignedIn && !inAuthGroup) {
      router.replace("/(auth)/sign-in");
    } else if (isSignedIn && inAuthGroup) {
      router.replace("/(tabs)");
    }
  }, [isLoaded, isSignedIn, user, segments]);

  return <Slot />;
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <GestureHandlerRootView style={{ flex: 1 }}>
        <ThemeProvider>
          <ThemeVars>
            <ClerkProvider
              publishableKey={clerkPublishableKey}
              tokenCache={tokenCache}
            >
              <ClerkLoaded>
                <ConvexProviderWithAuth
                  client={convex}
                  useAuth={useAuthForConvex}
                >
                  <ThemedStatusBar />
                  <AuthGate />
                </ConvexProviderWithAuth>
              </ClerkLoaded>
            </ClerkProvider>
          </ThemeVars>
        </ThemeProvider>
      </GestureHandlerRootView>
    </SafeAreaProvider>
  );
}

function ThemedStatusBar() {
  const { isDark } = useTheme();
  return <StatusBar style={isDark ? "light" : "dark"} />;
}

/** Injects CSS variable values at the root so all NativeWind classes pick them up */
const lightVars = vars({
  "--color-background": "#f5f5f7",
  "--color-surface": "#ffffff",
  "--color-surface-light": "#f0f0f4",
  "--color-surface-elevated": "#ffffff",
  "--color-border": "#e2e2ea",
  "--color-border-light": "#d1d1dc",
  "--color-primary": "#7c3aed",
  "--color-primary-light": "#8b5cf6",
  "--color-primary-dim": "rgba(124, 58, 237, 0.1)",
  "--color-text": "#1a1a2e",
  "--color-text-secondary": "#6b6b80",
  "--color-text-muted": "#9898ac",
});

const darkVars = vars({
  "--color-background": "#050507",
  "--color-surface": "#0f0f14",
  "--color-surface-light": "#16161e",
  "--color-surface-elevated": "#1c1c27",
  "--color-border": "#1e1e2a",
  "--color-border-light": "#2a2a3c",
  "--color-primary": "#8b5cf6",
  "--color-primary-light": "#a78bfa",
  "--color-primary-dim": "rgba(139, 92, 246, 0.15)",
  "--color-text": "#eeeef0",
  "--color-text-secondary": "#8888a0",
  "--color-text-muted": "#4a4a64",
});

function ThemeVars({ children }: { children: React.ReactNode }) {
  const { isDark } = useTheme();
  return (
    <View style={[{ flex: 1 }, isDark ? darkVars : lightVars]}>{children}</View>
  );
}
