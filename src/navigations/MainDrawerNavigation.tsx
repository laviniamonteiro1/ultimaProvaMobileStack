import React from "react";
import { createDrawerNavigator } from "@react-navigation/drawer";
import { colors } from "../styles/colors";
import { CustomDrawerContent } from "../components/CustomDrawerContent";

import { StackNavigation } from "./StackNavigation";

const Drawer = createDrawerNavigator();

export function MainDrawerNavigation() {
  return (
    <Drawer.Navigator
      drawerContent={(props) => <CustomDrawerContent {...props} />}
      screenOptions={{
        headerStyle: { backgroundColor: colors.primary },
        headerTintColor: colors.white,
        drawerStyle: { backgroundColor: colors.primary },
        headerShown: false
      }}
    >
      <Drawer.Screen 
        name="Menu" 
        component={StackNavigation}
      />
    </Drawer.Navigator>
  );
}
