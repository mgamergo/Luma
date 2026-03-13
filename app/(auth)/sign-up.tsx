import { useOAuth, useSignUp } from "@clerk/clerk-expo";
import { Ionicons } from "@expo/vector-icons";
import { Link, useRouter } from "expo-router";
import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import { useWarmUpBrowser } from "@/hooks/useWarmUpBrowser";

export default function SignUpScreen() {
  useWarmUpBrowser();

  const { signUp, setActive, isLoaded } = useSignUp();
  const { startOAuthFlow } = useOAuth({ strategy: "oauth_google" });
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [pendingVerification, setPendingVerification] = useState(false);
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const onGoogleSignUp = useCallback(async () => {
    try {
      setError("");
      setGoogleLoading(true);
      const { createdSessionId, setActive: setActiveSession } =
        await startOAuthFlow();

      if (createdSessionId && setActiveSession) {
        await setActiveSession({ session: createdSessionId });
        router.replace("/(tabs)");
      }
    } catch (err: any) {
      setError(err.errors?.[0]?.message ?? "Google sign up failed");
    } finally {
      setGoogleLoading(false);
    }
  }, [startOAuthFlow]);

  const onSignUp = useCallback(async () => {
    if (!isLoaded) return;
    setError("");
    setLoading(true);

    try {
      await signUp.create({
        emailAddress: email,
        password,
      });

      await signUp.prepareEmailAddressVerification({
        strategy: "email_code",
      });

      setPendingVerification(true);
    } catch (err: any) {
      setError(err.errors?.[0]?.message ?? "Sign up failed");
    } finally {
      setLoading(false);
    }
  }, [isLoaded, email, password]);

  const onVerify = useCallback(async () => {
    if (!isLoaded) return;
    setError("");
    setLoading(true);

    try {
      const result = await signUp.attemptEmailAddressVerification({
        code,
      });

      if (result.status === "complete") {
        await setActive({ session: result.createdSessionId });
        router.replace("/(tabs)");
      }
    } catch (err: any) {
      setError(err.errors?.[0]?.message ?? "Verification failed");
    } finally {
      setLoading(false);
    }
  }, [isLoaded, code]);

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      className="flex-1 bg-background"
    >
      <ScrollView
        contentContainerStyle={{ flexGrow: 1, justifyContent: "center" }}
        keyboardShouldPersistTaps="handled"
        className="px-7"
      >
        {/* Brand */}
        <View className="items-center mb-14">
          <View className="w-16 h-16 rounded-2xl bg-primary-dim items-center justify-center mb-5">
            <Ionicons name="moon" size={28} color="#8b5cf6" />
          </View>
          <Text className="text-[32px] font-bold text-text tracking-tight">
            Luma
          </Text>
          <Text className="text-text-muted mt-1.5 text-[15px]">
            Create your account
          </Text>
        </View>

        {!pendingVerification ? (
          <>
            {/* Google OAuth */}
            <TouchableOpacity
              className="flex-row items-center justify-center rounded-2xl py-[14px] mb-7 border border-border-light"
              style={{ backgroundColor: "rgba(255,255,255,0.04)" }}
              onPress={onGoogleSignUp}
              disabled={googleLoading}
              activeOpacity={0.65}
            >
              {googleLoading ? (
                <ActivityIndicator color="#8888a0" />
              ) : (
                <>
                  <Ionicons name="logo-google" size={18} color="#eeeef0" />
                  <Text className="text-text font-medium text-[15px] ml-3">
                    Continue with Google
                  </Text>
                </>
              )}
            </TouchableOpacity>

            {/* Divider */}
            <View className="flex-row items-center mb-7">
              <View className="flex-1 h-px bg-border" />
              <Text className="text-text-muted text-xs mx-4 uppercase tracking-wider">
                or
              </Text>
              <View className="flex-1 h-px bg-border" />
            </View>

            {/* Sign Up Form */}
            <View className="gap-5">
              <View>
                <Text className="text-text-secondary text-xs mb-2 ml-0.5 uppercase tracking-wider">
                  Email
                </Text>
                <TextInput
                  className="bg-surface border border-border rounded-xl px-4 py-3.5 text-text text-[15px]"
                  placeholder="you@example.com"
                  placeholderTextColor="#4a4a64"
                  value={email}
                  onChangeText={setEmail}
                  autoCapitalize="none"
                  keyboardType="email-address"
                  autoComplete="email"
                />
              </View>

              <View>
                <Text className="text-text-secondary text-xs mb-2 ml-0.5 uppercase tracking-wider">
                  Password
                </Text>
                <TextInput
                  className="bg-surface border border-border rounded-xl px-4 py-3.5 text-text text-[15px]"
                  placeholder="Min 8 characters"
                  placeholderTextColor="#4a4a64"
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry
                />
              </View>

              {error ? (
                <Text className="text-red-400 text-[13px] ml-0.5">{error}</Text>
              ) : null}

              <TouchableOpacity
                className="bg-primary rounded-xl py-[14px] items-center mt-1"
                onPress={onSignUp}
                disabled={loading}
                activeOpacity={0.75}
              >
                {loading ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text className="text-white font-semibold text-[15px]">
                    Create Account
                  </Text>
                )}
              </TouchableOpacity>
            </View>
          </>
        ) : (
          /* Verification Form */
          <View className="gap-5">
            <View className="items-center mb-2">
              <View className="w-14 h-14 rounded-2xl bg-primary-dim items-center justify-center mb-4">
                <Ionicons name="mail-outline" size={24} color="#8b5cf6" />
              </View>
              <Text className="text-text font-semibold text-lg mb-1">
                Check your email
              </Text>
              <Text className="text-text-muted text-[13px] text-center leading-5">
                We sent a verification code to{"\n"}
                <Text className="text-text-secondary">{email}</Text>
              </Text>
            </View>

            <View>
              <Text className="text-text-secondary text-xs mb-2 ml-0.5 uppercase tracking-wider">
                Verification Code
              </Text>
              <TextInput
                className="bg-surface border border-border rounded-xl px-4 py-3.5 text-text text-[18px] text-center tracking-[8px]"
                placeholder="000000"
                placeholderTextColor="#4a4a64"
                value={code}
                onChangeText={setCode}
                keyboardType="number-pad"
                maxLength={6}
              />
            </View>

            {error ? (
              <Text className="text-red-400 text-[13px] ml-0.5">{error}</Text>
            ) : null}

            <TouchableOpacity
              className="bg-primary rounded-xl py-[14px] items-center mt-1"
              onPress={onVerify}
              disabled={loading}
              activeOpacity={0.75}
            >
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text className="text-white font-semibold text-[15px]">
                  Verify
                </Text>
              )}
            </TouchableOpacity>
          </View>
        )}

        {/* Footer */}
        <View className="flex-row justify-center mt-10 mb-8">
          <Text className="text-text-muted text-[13px]">
            Already have an account?{" "}
          </Text>
          <Link href="/(auth)/sign-in" asChild>
            <TouchableOpacity>
              <Text className="text-primary font-semibold text-[13px]">
                Sign In
              </Text>
            </TouchableOpacity>
          </Link>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
