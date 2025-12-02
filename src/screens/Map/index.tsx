import React, { useEffect, useState, useRef } from "react";
import { View, Text, Image, Modal, TouchableOpacity } from "react-native";
import MapView, { Marker, Callout, PROVIDER_GOOGLE } from "react-native-maps";
import MapViewCluster from "react-native-map-clustering";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Ionicons } from "@expo/vector-icons";
import { styles } from "./styles";
import { colors } from "../../styles/colors";

type FotoType = {
  id: string;
  uri: string;
  legenda: string;
  data: string;
  location?: {
    latitude: number;
    longitude: number;
  };
};

export function MapScreen({ navigation }: any) {
  const [fotos, setFotos] = useState<FotoType[]>([]);
  const [filteredFotos, setFilteredFotos] = useState<FotoType[]>([]);
  const [selectedFoto, setSelectedFoto] = useState<FotoType | null>(null);
  const [userLocation, setUserLocation] = useState<{ latitude: number; longitude: number } | null>(null);

  const mapRef = useRef<MapView>(null);

  // buscar fotos e localização do usuário
  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    const fotosJson = await AsyncStorage.getItem("@fotos");
    const fotosArray: FotoType[] = fotosJson ? JSON.parse(fotosJson) : [];

    const onlyWithLocation = fotosArray.filter(f => f.location);
    setFotos(onlyWithLocation);
    setFilteredFotos(onlyWithLocation);

    navigator.geolocation.getCurrentPosition(
      pos => {
        setUserLocation({
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
        });
      },
      err => console.log(err),
      { enableHighAccuracy: true }
    );

    fitToAll(onlyWithLocation);
  }

  function fitToAll(list: FotoType[]) {
    if (list.length === 0 || !mapRef.current) return;

    const coords = list.map(f => ({
      latitude: f.location!.latitude,
      longitude: f.location!.longitude,
    }));

    setTimeout(() => {
      mapRef.current?.fitToCoordinates(coords, {
        edgePadding: { top: 100, bottom: 100, left: 100, right: 100 },
        animated: true,
      });
    }, 500);
  }

  function centerUser() {
    if (!userLocation || !mapRef.current) return;
    mapRef.current.animateToRegion(
      {
        latitude: userLocation.latitude,
        longitude: userLocation.longitude,
        latitudeDelta: 0.01,
        longitudeDelta: 0.01,
      },
      700
    );
  }

  function filterRecent() {
    const now = Date.now();
    const oneDay = 24 * 60 * 60 * 1000;

    const filtered = fotos.filter(f => {
      const dt = new Date(f.data.split("/").reverse().join("-")).getTime();
      return now - dt < oneDay;
    });

    setFilteredFotos(filtered);
    fitToAll(filtered);
  }

  function filterWithLegenda() {
    const filtered = fotos.filter(f => f.legenda.trim().length > 0);
    setFilteredFotos(filtered);
    fitToAll(filtered);
  }

  function resetFilters() {
    setFilteredFotos(fotos);
    fitToAll(fotos);
  }

  // COR DO MARKER → baseada na idade da foto
  function getMarkerBorderColor(foto: FotoType) {
    const now = Date.now();
    const dt = new Date(foto.data.split("/").reverse().join("-")).getTime();
    const diff = now - dt;

    const oneDay = 24 * 60 * 60 * 1000;
    const oneWeek = 7 * oneDay;

    if (diff < oneDay) return "#4CAF50"; // verde
    if (diff < oneWeek) return "#FFC107"; // amarelo
    return "#F44336"; // vermelho
  }

  return (
    <View style={{ flex: 1 }}>

      {/* 🔵 FILTROS */}
      <View style={styles.filterBar}>
        <TouchableOpacity onPress={filterRecent} style={styles.filterButton}>
          <Text style={styles.filterText}>Recentes</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={filterWithLegenda} style={styles.filterButton}>
          <Text style={styles.filterText}>Com Legenda</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={resetFilters} style={styles.filterButton}>
          <Text style={styles.filterText}>Todas</Text>
        </TouchableOpacity>
      </View>

      {/* MAPA COM CLUSTER */}
      <MapViewCluster
        ref={mapRef}
        provider={PROVIDER_GOOGLE}
        style={{ flex: 1 }}
        showsUserLocation
        clusterColor={colors.primary}
        radius={70}
        animationEnabled
        initialRegion={{
          latitude: -15.77972,
          longitude: -47.92972,
          latitudeDelta: 30,
          longitudeDelta: 30,
        }}
      >
        {filteredFotos.map(foto => (
          <Marker
            key={foto.id}
            coordinate={{
              latitude: foto.location!.latitude,
              longitude: foto.location!.longitude,
            }}
          >
            <View style={{
              borderWidth: 3,
              borderColor: getMarkerBorderColor(foto),
              borderRadius: 40,
              overflow: "hidden",
              width: 55,
              height: 55,
            }}>
              <Image source={{ uri: foto.uri }} style={{ width: "100%", height: "100%" }} />
            </View>

            <Callout onPress={() => setSelectedFoto(foto)}>
              <View style={{ width: 180 }}>
                <Text style={{ fontWeight: "bold" }}>{foto.data}</Text>
                <Text numberOfLines={2}>
                  {foto.legenda || "Sem legenda"}
                </Text>
                <Text style={{ marginTop: 4, color: colors.primary }}>
                  Toque para abrir →
                </Text>
              </View>
            </Callout>
          </Marker>
        ))}
      </MapViewCluster>

      {/* 🔙 BOTÃO VOLTAR */}
      <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
        <Ionicons name="arrow-back" size={24} color="#fff" />
      </TouchableOpacity>

      {/* 🎯 BOTÃO CENTRALIZAR USUÁRIO */}
      <TouchableOpacity style={styles.fabUser} onPress={centerUser}>
        <Ionicons name="navigate" size={24} color="#fff" />
      </TouchableOpacity>

      {/* 🎯 BOTÃO MOSTRAR TODAS AS FOTOS */}
      <TouchableOpacity style={styles.fabAll} onPress={() => fitToAll(filteredFotos)}>
        <Ionicons name="images" size={24} color="#fff" />
      </TouchableOpacity>

      {/* MODAL DA FOTO */}
      <Modal visible={!!selectedFoto} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <TouchableOpacity style={styles.modalCloseButton} onPress={() => setSelectedFoto(null)}>
            <Ionicons name="close" size={28} color="#fff" />
          </TouchableOpacity>

          {selectedFoto && (
            <View style={styles.modalCard}>
              <Image source={{ uri: selectedFoto.uri }} style={styles.modalImage} />

              <View style={styles.modalContent}>
                <Text style={styles.modalDate}>{selectedFoto.data}</Text>

                <Text style={styles.modalLegend}>
                  {selectedFoto.legenda || "Sem legenda"}
                </Text>

                <View style={styles.modalLocationRow}>
                  <Ionicons name="location-outline" size={18} color="#555" />
                  <Text style={styles.modalLocationText}>
                    {selectedFoto.location?.latitude.toFixed(4)}, {selectedFoto.location?.longitude.toFixed(4)}
                  </Text>
                </View>
              </View>
            </View>
          )}
        </View>
      </Modal>

    </View>
  );
}
