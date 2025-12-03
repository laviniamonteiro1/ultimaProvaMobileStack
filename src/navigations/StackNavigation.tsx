import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { DrawerToggleButton } from "@react-navigation/drawer";

import { GaleriaScreen } from "../screens/Galeria";
import { CameraScreen } from "../screens/Camera";
import { MapScreen } from "../screens/Map";
import { colors } from "../styles/colors";

const Stack = createNativeStackNavigator();

export function StackNavigation() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: true,
        headerStyle: { backgroundColor: colors.primary },
        headerTintColor: colors.white,
        headerTransparent: false,
        headerBlurEffect: "none",
      }}
    >
      {/* GALERIA */}
      <Stack.Screen
        name="Galeria"
        component={GaleriaScreen}
        options={{
          title: "Minhas Imagens",
          headerLeft: () => <DrawerToggleButton tintColor={colors.white} />,
        }}
      />

      {/* CÂMERA */}
      <Stack.Screen
        name="Câmera"
        component={CameraScreen}
        options={{
          title: "Câmera",
          headerLeft: () => <DrawerToggleButton tintColor={colors.white} />,
        }}
      />

      {/* MAPA */}
      <Stack.Screen
        name="Mapa"
        component={MapScreen}
        options={{
          title: "Mapa",
          headerLeft: () => <DrawerToggleButton tintColor={colors.white} />,
        }}
      />
    </Stack.Navigator>
  );
}
