import {
  View,
  Text,
  FlatList,
  ActivityIndicator,
  StyleSheet,
  TouchableOpacity,
  Image,
  Alert,
} from "react-native";
import { useEffect, useState } from "react";
import { Ionicons } from "@expo/vector-icons";
import api from "../api";

interface Recipe {
  _id: string;
  name: string;
  cuisine: string;
  difficulty: string;
  rating: number;
  image: string;
}

export default function RecipeScreen() {
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [loading, setLoading] = useState(true);
  const [liked, setLiked] = useState<string[]>([]);

  useEffect(() => {
    fetchRecipes();
  }, []);

  const fetchRecipes = async () => {
    try {
      const res = await api.get("/recipes");
      setRecipes(res.data.data.recipes);
    } catch (error) {
      console.log("Error loading recipes", error);
    } finally {
      setLoading(false);
    }
  };

  const handleLike = async (recipeId: string) => {
    try {
      await api.post(`/users/favorites/${recipeId}`);
      setLiked((prev) => [...prev, recipeId]);
    } catch (error: any) {
      if (error.response?.status === 400) {
        Alert.alert("Already liked");
      } else {
        Alert.alert("Error", "Could not add to favorites");
      }
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>All Recipes</Text>

      <FlatList
        data={recipes}
        keyExtractor={(item) => item._id}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => {
          const isLiked = liked.includes(item._id);

          return (
            <View style={styles.card}>
              <Image source={{ uri: item.image }} style={styles.image} />

              <View style={styles.cardContent}>
                <View style={styles.row}>
                  <Text style={styles.name}>{item.name}</Text>

                  <TouchableOpacity onPress={() => handleLike(item._id)}>
                    <Ionicons
                      name={isLiked ? "heart" : "heart-outline"}
                      size={22}
                      color={isLiked ? "red" : "#555"}
                    />
                  </TouchableOpacity>
                </View>

                <Text style={styles.meta}>
                  {item.cuisine} • {item.difficulty} • ⭐ {item.rating}
                </Text>
              </View>
            </View>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: "#f8f9fa",
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  heading: {
    fontSize: 22,
    fontWeight: "bold",
    marginBottom: 16,
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 14,
    marginBottom: 16,
    overflow: "hidden",
    elevation: 3,
  },
  image: {
    width: "100%",
    height: 170,
  },
  cardContent: {
    padding: 14,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 6,
  },
  name: {
    fontSize: 16,
    fontWeight: "600",
    flex: 1,
    marginRight: 8,
  },
  meta: {
    fontSize: 13,
    color: "#666",
  },
});
