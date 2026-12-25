import React, { useEffect, useMemo, useState } from 'react';
import {
  SafeAreaView,
  View,
  Text,
  TextInput,
  FlatList,
  Image,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { supabase } from './lib/supabase';

const YEDEK_TARIFLER = [
  {
    id: 1,
    baslik: 'Ihlamur, Zencefil ve Limon Çayı',
    etki_alani: 'Boğaz Rahatlatma',
    sure: '10 dk',
    malzemeler:
      '• 1 tutam ıhlamur çiçeği\n• 2-3 ince dilim taze zencefil\n• 1 dilim limon\n• 1 su bardağı sıcak su',
    hazirlanis:
      '1. Zencefil dilimlerini ve ıhlamuru fincana koy.\n2. Üzerine kaynar su ekleyip ağzını kapat.\n3. 8-10 dakika demledikten sonra süzüp limon dilimini ekle.',
    gorsel_url:
      'https://images.unsplash.com/photo-1544787219-7f47ccb76574?auto=format&fit=crop&w=800&q=80',
    uyari:
      'Genel bilgilendirme amaçlıdır; doktor tavsiyesi yerine geçmez. Kan sulandırıcı ilaç kullananlar veya hamileler tüketmeden önce doktora danışmalıdır.',
  },
  {
    id: 2,
    baslik: 'Nane ve Papatya Karışımı',
    etki_alani: 'Mide ve Sindirim',
    sure: '8 dk',
    malzemeler:
      '• 1 tatlı kaşığı kuru papatya\n• 1 tatlı kaşığı kuru nane yaprağı\n• 1 su bardağı sıcak su',
    hazirlanis:
      '1. Papatya ve naneyi demliğe veya büyük bir fincana al.\n2. Kaynamış suyu ekleyip üzerini ört.\n3. 7-8 dakika demleyip süzerek ılık tüket.',
    gorsel_url:
      'https://images.unsplash.com/photo-1576092768241-dec231879fc3?auto=format&fit=crop&w=800&q=80',
    uyari:
      'Genel bilgilendirme amaçlıdır; doktor tavsiyesi yerine geçmez. Papatya ailesine alerjisi olanlar dikkatli olmalıdır.',
  },
  {
    id: 3,
    baslik: 'Melisa ve Lavanta Akşam Çayı',
    etki_alani: 'Sakinleşme ve Uyku',
    sure: '7 dk',
    malzemeler:
      '• 1 tatlı kaşığı kuru melisa yaprağı\n• 3-4 adet kuru lavanta tomurcuğu\n• 1 su bardağı sıcak su',
    hazirlanis:
      '1. Melisa ve lavantayı fincana yerleştir.\n2. Sıcak suyu döküp 6-7 dakika demle.\n3. Süzerek akşam saatlerinde tüket.',
    gorsel_url:
      'https://images.unsplash.com/photo-1597481499750-3e6b22637e12?auto=format&fit=crop&w=800&q=80',
    uyari:
      'Genel bilgilendirme amaçlıdır; doktor tavsiyesi yerine geçmez. Düzenli ilaç kullananlar veya emziren anneler hekime danışmalıdır.',
  },
];

export default function App() {
  const [tarifler, setTarifler] = useState([]);
  const [yukleniyor, setYukleniyor] = useState(true);
  const [seciliTarif, setSeciliTarif] = useState(null);
  const [seciliKategori, setSeciliKategori] = useState('Tümü');
  const [aramaMetni, setAramaMetni] = useState('');

  useEffect(() => {
    async function tarifleriYukle() {
      setYukleniyor(true);
      const { data, error } = await supabase
        .from('tarifler')
        .select('*')
        .order('id', { ascending: true });

      if (!error && data && data.length > 0) {
        setTarifler(data);
      } else {
        setTarifler(YEDEK_TARIFLER);
      }
      setYukleniyor(false);
    }

    tarifleriYukle();
  }, []);

  const kategoriler = useMemo(() => {
    const alanlar = tarifler.map((t) => t.etki_alani).filter(Boolean);
    return ['Tümü', ...Array.from(new Set(alanlar))];
  }, [tarifler]);

  const filtrelenmisTarifler = useMemo(() => {
    return tarifler.filter((item) => {
      const kategoriUygun =
        seciliKategori === 'Tümü' || item.etki_alani === seciliKategori;
      const aranan = aramaMetni.trim().toLowerCase();
      const aramaUygun =
        !aranan ||
        (item.baslik && item.baslik.toLowerCase().includes(aranan)) ||
        (item.etki_alani && item.etki_alani.toLowerCase().includes(aranan)) ||
        (item.malzemeler && item.malzemeler.toLowerCase().includes(aranan));
      return kategoriUygun && aramaUygun;
    });
  }, [tarifler, seciliKategori, aramaMetni]);

  if (seciliTarif) {
    return (
      <SafeAreaView style={styles.container}>
        <ScrollView style={styles.detayScroll} showsVerticalScrollIndicator={false}>
          <TouchableOpacity
            style={styles.geriButon}
            onPress={() => setSeciliTarif(null)}
          >
            <Text style={styles.geriYazi}>← Menüye Dön</Text>
          </TouchableOpacity>

          {seciliTarif.gorsel_url ? (
            <Image
              source={{ uri: seciliTarif.gorsel_url }}
              style={styles.detayGorsel}
              resizeMode="cover"
            />
          ) : null}

          <View style={styles.etiketSatiri}>
            <View style={styles.etiket}>
              <Text style={styles.etiketYazi}>{seciliTarif.etki_alani}</Text>
            </View>
            {seciliTarif.sure ? (
              <View style={styles.sureEtiket}>
                <Text style={styles.sureYazi}>⏱ {seciliTarif.sure}</Text>
              </View>
            ) : null}
          </View>

          <Text style={styles.detayBaslik}>{seciliTarif.baslik}</Text>

          <View style={styles.kartBolum}>
            <Text style={styles.bolumBaslik}>Malzemeler</Text>
            <Text style={styles.metin}>{seciliTarif.malzemeler}</Text>
          </View>

          <View style={styles.kartBolum}>
            <Text style={styles.bolumBaslik}>Hazırlanışı</Text>
            <Text style={styles.metin}>{seciliTarif.hazirlanis}</Text>
          </View>

          <View style={styles.uyariKutusu}>
            <Text style={styles.uyariBaslik}>Önemli Bilgilendirme</Text>
            <Text style={styles.uyariMetin}>
              {seciliTarif.uyari ||
                'Bu bilgiler genel bilgilendirme amaçlıdır; doktor tavsiyesi yerine geçmez.'}
            </Text>
          </View>
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.ustAlan}>
        <Text style={styles.anaBaslik}>Bitki Çayı & Karışım Menüsü</Text>
        <Text style={styles.altAciklama}>
          Rahatlatıcı bitkisel tarifleri inceleyebilir, kategoriye göre seçebilirsin.
        </Text>

        <TextInput
          style={styles.aramaKutusu}
          placeholder="Çay, bitki veya etki alanı ara..."
          placeholderTextColor="#6c8579"
          value={aramaMetni}
          onChangeText={setAramaMetni}
        />

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.kategoriBar}
        >
          {kategoriler.map((kategori) => {
            const aktif = seciliKategori === kategori;
            return (
              <TouchableOpacity
                key={kategori}
                style={[styles.kategoriChip, aktif && styles.kategoriChipAktif]}
                onPress={() => setSeciliKategori(kategori)}
              >
                <Text
                  style={[
                    styles.kategoriYazi,
                    aktif && styles.kategoriYaziAktif,
                  ]}
                >
                  {kategori}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {yukleniyor ? (
        <View style={styles.merkez}>
          <ActivityIndicator size="large" color="#2d6a4f" />
          <Text style={styles.yukleniyorYazi}>Tarifler yükleniyor...</Text>
        </View>
      ) : (
        <FlatList
          data={filtrelenmisTarifler}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={styles.listeAlan}
          ListEmptyComponent={
            <View style={styles.bosKutu}>
              <Text style={styles.bosYazi}>
                Bu filtreye uygun tarif bulunamadı.
              </Text>
            </View>
          }
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.menuKart}
              activeOpacity={0.85}
              onPress={() => setSeciliTarif(item)}
            >
              {item.gorsel_url ? (
                <Image
                  source={{ uri: item.gorsel_url }}
                  style={styles.menuGorsel}
                  resizeMode="cover"
                />
              ) : (
                <View style={styles.gorselYok}>
                  <Text style={styles.gorselYokYazi}>Bitki</Text>
                </View>
              )}

              <View style={styles.menuIcerik}>
                <View style={styles.miniEtiket}>
                  <Text style={styles.miniEtiketYazi}>{item.etki_alani}</Text>
                </View>
                <Text style={styles.menuBaslik}>{item.baslik}</Text>
                <Text style={styles.menuOzet} numberOfLines={2}>
                  {item.malzemeler}
                </Text>
              </View>
            </TouchableOpacity>
          )}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f3f7f4' },
  ustAlan: { paddingTop: 14, paddingHorizontal: 16, paddingBottom: 8 },
  anaBaslik: { fontSize: 24, fontWeight: 'bold', color: '#1b4332' },
  altAciklama: { fontSize: 13, color: '#4f6d5e', marginTop: 4, lineHeight: 18 },
  aramaKutusu: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 15,
    color: '#1b4332',
    marginTop: 12,
    borderWidth: 1,
    borderColor: '#dce6df',
  },
  kategoriBar: { marginTop: 12, marginBottom: 4 },
  kategoriChip: {
    backgroundColor: '#ffffff',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 8,
    borderWidth: 1,
    borderColor: '#d4e0d8',
  },
  kategoriChipAktif: { backgroundColor: '#2d6a4f', borderColor: '#2d6a4f' },
  kategoriYazi: { fontSize: 13, fontWeight: '600', color: '#2d6a4f' },
  kategoriYaziAktif: { color: '#ffffff' },
  listeAlan: { padding: 16, paddingTop: 8 },
  menuKart: {
    flexDirection: 'row',
    backgroundColor: '#ffffff',
    borderRadius: 16,
    marginBottom: 14,
    overflow: 'hidden',
    elevation: 2,
  },
  menuGorsel: { width: 108, height: 118 },
  gorselYok: {
    width: 108,
    height: 118,
    backgroundColor: '#d8e6dc',
    alignItems: 'center',
    justifyContent: 'center',
  },
  gorselYokYazi: { color: '#2d6a4f', fontWeight: 'bold' },
  menuIcerik: { flex: 1, padding: 12, justifyContent: 'center' },
  miniEtiket: {
    alignSelf: 'flex-start',
    backgroundColor: '#e6f2ea',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    marginBottom: 6,
  },
  miniEtiketYazi: { fontSize: 11, fontWeight: '700', color: '#2d6a4f' },
  menuBaslik: { fontSize: 16, fontWeight: 'bold', color: '#163024' },
  menuOzet: { fontSize: 12, color: '#5c7268', marginTop: 5, lineHeight: 17 },
  detayScroll: { padding: 16 },
  geriButon: { marginBottom: 12, paddingVertical: 4 },
  geriYazi: { fontSize: 16, fontWeight: 'bold', color: '#2d6a4f' },
  detayGorsel: {
    width: '100%',
    height: 220,
    borderRadius: 16,
    marginBottom: 14,
  },
  etiketSatiri: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 },
  etiket: {
    backgroundColor: '#d8f3dc',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
  },
  etiketYazi: { fontSize: 12, fontWeight: 'bold', color: '#1b4332' },
  sureEtiket: {
    backgroundColor: '#edf2f0',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
  },
  sureYazi: { fontSize: 12, fontWeight: '600', color: '#3f594d' },
  detayBaslik: { fontSize: 24, fontWeight: 'bold', color: '#163024', marginBottom: 12 },
  kartBolum: {
    backgroundColor: '#ffffff',
    padding: 14,
    borderRadius: 14,
    marginBottom: 12,
  },
  bolumBaslik: { fontSize: 17, fontWeight: 'bold', color: '#1b4332', marginBottom: 6 },
  metin: { fontSize: 15, lineHeight: 22, color: '#25332c' },
  uyariKutusu: {
    backgroundColor: '#fff4d6',
    padding: 14,
    borderRadius: 14,
    marginTop: 4,
    marginBottom: 28,
    borderWidth: 1,
    borderColor: '#f3d58d',
  },
  uyariBaslik: { fontSize: 14, fontWeight: 'bold', color: '#664d03', marginBottom: 4 },
  uyariMetin: { fontSize: 13, lineHeight: 19, color: '#664d03' },
  merkez: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  yukleniyorYazi: { marginTop: 10, color: '#2d6a4f', fontSize: 14 },
  bosKutu: {
    backgroundColor: '#ffffff',
    padding: 20,
    borderRadius: 14,
    alignItems: 'center',
    marginTop: 12,
  },
  bosYazi: { color: '#4f6d5e', fontSize: 14 },
});
