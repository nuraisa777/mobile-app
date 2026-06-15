import React, { useState, useRef } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, ActivityIndicator, Alert, Platform } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

export default function MultiItemScanner() {
  const [permission, requestPermission] = useCameraPermissions();
  const [loading, setLoading] = useState(false);
  const cameraRef = useRef<any>(null);
  const router = useRouter();

  if (!permission?.granted) {
    return (
      <View style={styles.permissionContainer}>
        <Ionicons name="camera-outline" size={80} color="#b2bec3" />
        <Text style={styles.permissionText}>Camera access is required to scan receipts.</Text>
        <TouchableOpacity style={styles.btn} onPress={requestPermission}>
          <Text style={styles.btnText}>Enable Camera</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const processImage = async () => {
    if (!cameraRef.current || loading) return;
    setLoading(true);

    try {
      // Capture the photo
      const photo = await cameraRef.current.takePictureAsync({ base64: true, quality: 0.5 });
      
      const formData = new FormData();
      formData.append('base64Image', `data:image/jpg;base64,${photo.base64}`);
      formData.append('apikey', 'K81569881488957'); 
      formData.append('isOverlayRequired', 'false');
      formData.append('OCREngine', '2'); 

      // 1. OCR Processing
      const response = await fetch('https://api.ocr.space/parse/image', {
        method: 'POST',
        body: formData,
      });

      const result = await response.json();
      
      if (result.ParsedResults && result.ParsedResults.length > 0) {
        const rawText = result.ParsedResults[0].ParsedText;
        const lines: string[] = rawText.split(/\r?\n/);
        
        const scannedItems: { name: string, quantity: number }[] = [];

        lines.forEach((line: string) => {
          const cleanLine = line.trim();
          
          // 1. Filter out receipt noise
          if (!cleanLine || cleanLine.length < 3) return;
          if (/(TOTAL|SUBTOTAL|TAX|CASH|CHANGE|VISA|DEBIT|THANK|DATE|STREET|TEL|DUPLICATE|ITEMS|WELCOME)/i.test(cleanLine)) return;

          // 2. FIXED REGEX MATRIX: Mas flexible sa spaces at kayang kumuha ng numero kahit may nakatagong space sa dulo (\s*$)
          const qtyAtEnd = cleanLine.match(/^(.*?)\s+x?(\d+)\s*$/);
          const qtyAtStart = cleanLine.match(/^(\d+)\s+x?(.*)$/);
          
          // Pangsalo kung nasa gitna o may kung anong format: Hinahanap ang huling grupo ng mga numero sa linya
          const fallbackExtract = cleanLine.match(/(.*)\s+(\d+)/);

          if (qtyAtEnd) {
            const name = qtyAtEnd[1].replace(/[^a-zA-Z\s]/g, '').trim();
            const qty = parseInt(qtyAtEnd[2]);
            if (name.length > 2) scannedItems.push({ name, quantity: qty });
          } 
          else if (qtyAtStart) {
            const qty = parseInt(qtyAtStart[1]);
            const name = qtyAtStart[2].replace(/[^a-zA-Z\s]/g, '').trim();
            if (name.length > 2) scannedItems.push({ name, quantity: qty });
          }
          else if (fallbackExtract) {
            const name = fallbackExtract[1].replace(/[^a-zA-Z\s]/g, '').trim();
            const qty = parseInt(fallbackExtract[2]);
            if (name.length > 2) scannedItems.push({ name, quantity: qty });
          }
          else {
            // Ito na lang ang tunay na fallback kapag talagang walang makitang numero sa buong linya
            const nameOnly = cleanLine.replace(/[^a-zA-Z\s]/g, '').trim();
            if (nameOnly.length > 3) scannedItems.push({ name: nameOnly, quantity: 1 });
          }
        });

        if (scannedItems.length > 0) {
          // Group duplicates (e.g., two lines of "Garlic")
          const grouped = scannedItems.reduce((acc: any, item) => {
            const key = item.name.toLowerCase();
            if (acc[key]) {
              acc[key].quantity += item.quantity;
            } else {
              acc[key] = { name: item.name, quantity: item.quantity };
            }
            return acc;
          }, {});

          // Navigate to review screen
          router.push({
            pathname: '/review' as any, 
            params: { items: JSON.stringify(Object.values(grouped)) }
          });

        } else {
          Alert.alert("Scan Result", "No items detected. Try holding the receipt closer or ensure lighting is good.");
        }
      }
    } catch (error) {
      console.error("Scanner Error:", error);
      Alert.alert("Scanner Error", "Could not process image. Check your internet connection.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <CameraView style={styles.camera} ref={cameraRef} />
      
      <View style={styles.overlay}>
        <View style={styles.header}>
            <TouchableOpacity onPress={() => router.back()} style={styles.closeBtn}>
                <Ionicons name="arrow-back" size={24} color="white" />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Smart Scanner</Text>
        </View>

        <View style={styles.scanArea}>
            <View style={[styles.corner, { top: 0, left: 0, borderTopWidth: 4, borderLeftWidth: 4 }]} />
            <View style={[styles.corner, { top: 0, right: 0, borderTopWidth: 4, borderRightWidth: 4 }]} />
            <View style={[styles.corner, { bottom: 0, left: 0, borderBottomWidth: 4, borderLeftWidth: 4 }]} />
            <View style={[styles.corner, { bottom: 0, right: 0, borderBottomWidth: 4, borderRightWidth: 4 }]} />
        </View>

        <Text style={styles.hint}>Align items within the box</Text>

        <View style={styles.footer}>
          {loading ? (
            <View style={styles.loadingBox}>
                <ActivityIndicator size="large" color="#FFF" />
                <Text style={styles.loadingText}>Analyzing Receipt...</Text>
            </View>
          ) : (
            <TouchableOpacity style={styles.captureBtn} onPress={processImage}>
              <View style={styles.captureInner} />
            </TouchableOpacity>
          )}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  camera: { flex: 1 },
  overlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.3)', alignItems: 'center' },
  header: { width: '100%', flexDirection: 'row', alignItems: 'center', paddingTop: 60, paddingHorizontal: 20 },
  headerTitle: { color: 'white', fontSize: 20, fontWeight: 'bold', marginLeft: 20 },
  closeBtn: { padding: 5 },
  scanArea: { width: '80%', height: '50%', marginTop: 40, position: 'relative' },
  corner: { position: 'absolute', width: 40, height: 40, borderColor: '#0984e3', borderRadius: 10 },
  hint: { color: 'white', marginTop: 40, fontSize: 16, fontWeight: '500', opacity: 0.8 },
  footer: { position: 'absolute', bottom: 60 },
  captureBtn: { width: 80, height: 80, borderRadius: 40, borderWidth: 4, borderColor: 'white', justifyContent: 'center', alignItems: 'center' },
  captureInner: { width: 64, height: 64, borderRadius: 32, backgroundColor: 'white' },
  loadingBox: { alignItems: 'center' },
  loadingText: { color: 'white', marginTop: 10, fontWeight: '600' },
  permissionContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
  permissionText: { textAlign: 'center', marginVertical: 20, color: '#636e72' },
  btn: { backgroundColor: '#0984e3', padding: 15, borderRadius: 10 },
  btnText: { color: 'white', fontWeight: 'bold' }
});