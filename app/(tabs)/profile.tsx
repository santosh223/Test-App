import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator, Alert, ScrollView } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { Image } from "expo-image";
import api from "../api";
import { Ionicons } from "@expo/vector-icons";

interface User {
  _id: string;
  firstName: string;
  lastName: string;
  username: string;
  email: string;
  image?: string;
  bio?: string;
  favoriteRecipes: any[];
  createdRecipes: any[];
}

export default function ProfileScreen() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const res = await api.get("/users/profile");
      if (res.data.success) {
        setUser(res.data.data);
      }
    } catch (error) {
      console.log("Error fetching profile:", error);
      // If 401, maybe redirect to login logic is handled elsewhere or manual redirect
      // For now just show alert if strictly needed, but subtle is better
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    try {
      await AsyncStorage.removeItem("token");
      router.replace("/services/login");
    } catch (e) {
      console.error("Logout error", e);
    }
  };

  if (loading) {
    return (
      <View style={[styles.container, styles.center]}>
        <ActivityIndicator size="large" color="#FF6347" />
      </View>
    );
  }

  if (!user) {
    return (
      <View style={[styles.container, styles.center]}>
        <Text style={styles.errorText}>Failed to load profile.</Text>
        <TouchableOpacity style={styles.secondaryButton} onPress={fetchProfile}>
          <Text style={styles.secondaryButtonText}>Retry</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.logoutButton, { marginTop: 20 }]} onPress={logout}>
          <Text style={styles.logoutButtonText}>Logout</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
  <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
    {/* HEADER */}
    <View style={styles.header}>
      <Image
        source={
          user.image
            ? { uri: user.image }
            : { uri: "https://plus.unsplash.com/premium_photo-1689568126014-06fea9d5d341?fm=jpg&q=60&w=3000&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MXx8cHJvZmlsZXxlbnwwfHwwfHx8MA%3D%3D" }
        }
        style={styles.avatar}
        contentFit="cover"
      />

      <Text style={styles.name}>
        {user.firstName} {user.lastName}
      </Text>
      <Text style={styles.username}>@{user.username}</Text>
    </View>

    {/* BIO */}
    <View style={styles.card}>
      <Text style={styles.sectionTitle}>About Me</Text>
      <Text style={styles.bioText}>
        {user.bio || "Tell people a little about yourself ✨"}
      </Text>
    </View>

    {/* STATS */}
    <View style={styles.statsWrapper}>
      <View style={styles.statCard}>
        <Ionicons name="heart" size={22} color="#ff4d4d" />
        <Text style={styles.statValue}>
          {user.favoriteRecipes?.length || 0}
        </Text>
        <Text style={styles.statLabel}>Favorites</Text>
      </View>

      <View style={styles.statCard}>
        <Ionicons name="restaurant" size={22} color="#FF6347" />
        <Text style={styles.statValue}>
          {user.createdRecipes?.length || 0}
        </Text>
        <Text style={styles.statLabel}>Recipes</Text>
      </View>
    </View>

    {/* LOGOUT */}
    <TouchableOpacity style={styles.logoutButton} onPress={logout}>
      <Ionicons
        name="log-out-outline"
        size={22}
        color="#fff"
        style={{ marginRight: 8 }}
      />
      <Text style={styles.logoutButtonText}>Logout</Text>
    </TouchableOpacity>
  </ScrollView>
);

}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f6fa",
  },
  contentContainer: {
    padding: 20,
    paddingBottom: 40,
  },

  header: {
    alignItems: "center",
    marginBottom: 30,
  },

  avatar: {
    width: 120,
    height: 120,
    borderRadius: 60,
    marginBottom: 14,
    backgroundColor: "#ddd",
    elevation: 5,
  },

  name: {
    fontSize: 26,
    fontWeight: "700",
    color: "#1a1a1a",
  },

  username: {
    fontSize: 15,
    color: "#777",
    marginTop: 4,
  },

  card: {
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 18,
    marginBottom: 22,
    elevation: 2,
  },

  sectionTitle: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 8,
  },

  bioText: {
    fontSize: 15,
    color: "#555",
    lineHeight: 22,
  },

  statsWrapper: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 30,
  },

  statCard: {
    width: "48%",
    backgroundColor: "#fff",
    borderRadius: 16,
    paddingVertical: 20,
    alignItems: "center",
    elevation: 2,
  },

  statValue: {
    fontSize: 22,
    fontWeight: "700",
    marginTop: 6,
    color: "#333",
  },

  statLabel: {
    fontSize: 14,
    color: "#777",
    marginTop: 4,
  },

  logoutButton: {
    backgroundColor: "#ff4d4d",
    borderRadius: 14,
    paddingVertical: 16,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    elevation: 3,
  },

  logoutButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },

  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },

  errorText: {
    fontSize: 16,
    color: "#666",
    marginBottom: 16,
  },

  secondaryButton: {
    paddingVertical: 10,
    paddingHorizontal: 20,
    backgroundColor: "#e1e4e8",
    borderRadius: 8,
  },

  secondaryButtonText: {
    color: "#333",
    fontWeight: "600",
  },
});
