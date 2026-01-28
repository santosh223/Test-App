import {
  View,
  Text,
  TextInput,
  Button,
  Alert,
  ActivityIndicator,
} from "react-native";
import { useState, useEffect } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import api from "../api"; // ✅ correct path

export default function LoginScreen() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  // 🔐 Auto redirect if already logged in
  useEffect(() => {
    const checkAuth = async () => {
      const token = await AsyncStorage.getItem("token");
      if (token) {
        router.replace("/(tabs)");
      }
    };
    checkAuth();
  }, []);

 const handleLogin = async () => {
  if (!email || !password) {
    Alert.alert("Error", "Please enter email and password");
    return;
  }

  try {
    setLoading(true);
    console.log("Trying login with:", email);

    const res = await api.post("/auth/login", {
      email,
      password,
    });

    console.log("Login response:", res.data);

    const token = res.data?.data?.token;

    if (!token) {
      Alert.alert("Error", "Token not received from server");
      return;
    }

    await AsyncStorage.setItem("token", token);

    // ✅ navigate ONLY after successful login
    router.replace("/(tabs)");
  } catch (error: any) {
    console.log("LOGIN ERROR:", error?.response?.data || error.message);
    Alert.alert("Login Failed", "Invalid email or password");
  } finally {
    setLoading(false);
  }
};


  return (
    <View style={{ padding: 20, marginTop: 100 }}>
      <Text
        style={{
          fontSize: 26,
          marginBottom: 30,
          textAlign: "center",
          fontWeight: "bold",
        }}
      >
        Login
      </Text>

      <TextInput
        placeholder="Email"
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        keyboardType="email-address"
        style={inputStyle}
      />

      <TextInput
        placeholder="Password"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        style={inputStyle}
      />

      {loading ? (
        <ActivityIndicator size="large" />
      ) : (
        <Button title="Login" onPress={handleLogin} />
      )}
    </View>
  );
}

const inputStyle = {
  borderWidth: 1,
  padding: 12,
  marginBottom: 14,
  borderRadius: 6,
};
