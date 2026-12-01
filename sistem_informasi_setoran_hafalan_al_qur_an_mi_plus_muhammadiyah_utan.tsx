import React, { useState, useEffect, useMemo, useRef } from 'react';
import { initializeApp } from 'firebase/app';
import { 
  getAuth, 
  signInAnonymously, 
  signInWithCustomToken, 
  onAuthStateChanged 
} from 'firebase/auth';
import { 
  getFirestore, 
  collection, 
  doc, 
  setDoc, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  onSnapshot,
  writeBatch
} from 'firebase/firestore';
import { 
  LayoutDashboard, Users, UserCheck, BookOpen, Target, 
  PlusCircle, History, BarChart3, FileText, Settings, 
  LogOut, Search, Printer, Download, FileSpreadsheet, 
  Edit, Trash2, CheckCircle, AlertCircle, Clock, 
  Menu, X, ChevronRight, Award, Shield, Database, Upload, Save, Eye
} from 'lucide-react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell 
} from 'recharts';

// ============================================================================
// KONFIGURASI FIREBASE & INISIALISASI
// ============================================================================
const firebaseConfig = typeof __firebase_config !== 'undefined' 
  ? JSON.parse(__firebase_config) 
  : {
      apiKey: "demo-key",
      authDomain: "demo.firebaseapp.com",
      projectId: "demo-project",
      storageBucket: "demo.appspot.com",
      messagingSenderId: "123456",
      appId: "1:123456:web:abcdef"
    };

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const appId = typeof __app_id !== 'undefined' ? __app_id : 'mi-plus-muhammadiyah-utan';

// ============================================================================
// DATA REFERENSI AL-QUR'AN & DATA AWAL (SEED DATA)
// ============================================================================
const DAFTAR_SURAH = [
  { no: 1, nama: "Al-Fatihah", ayat: 7, juz: 1 },
  { no: 78, nama: "An-Naba'", ayat: 40, juz: 30 },
  { no: 79, nama: "An-Nazi'at", ayat: 46, juz: 30 },
  { no: 80, nama: "'Abasa", ayat: 42, juz: 30 },
  { no: 81, nama: "At-Takwir", ayat: 29, juz: 30 },
  { no: 82, nama: "Al-Infitar", ayat: 19, juz: 30 },
  { no: 83, nama: "Al-Mutaffifin", ayat: 36, juz: 30 },
  { no: 84, nama: "Al-Insyiqaq", ayat: 25, juz: 30 },
  { no: 85, nama: "Al-Buruj", ayat: 22, juz: 30 },
  { no: 86, nama: "At-Tariq", ayat: 17, juz: 30 },
  { no: 87, nama: "Al-A'la", ayat: 19, juz: 30 },
  { no: 88, nama: "Al-Ghasyiyah", ayat: 26, juz: 30 },
  { no: 89, nama: "Al-Fajr", ayat: 30, juz: 30 },
  { no: 90, nama: "Al-Balad", ayat: 20, juz: 30 },
  { no: 91, nama: "Asy-Syams", ayat: 15, juz: 30 },
  { no: 92, nama: "Al-Lail", ayat: 21, juz: 30 },
  { no: 93, nama: "Ad-Duha", ayat: 11, juz: 30 },
  { no: 94, nama: "Asy-Syarh", ayat: 8, juz: 30 },
  { no: 95, nama: "At-Tin", ayat: 8, juz: 30 },
  { no: 96, nama: "Al-'Alaq", ayat: 19, juz: 30 },
  { no: 97, nama: "Al-Qadr", ayat: 5, juz: 30 },
  { no: 98, nama: "Al-Bayyinah", ayat: 8, juz: 30 },
  { no: 99, nama: "Az-Zalzalah", ayat: 8, juz: 30 },
  { no: 100, nama: "Al-'Adiyat", ayat: 11, juz: 30 },
  { no: 101, nama: "Al-Qari'ah", ayat: 11, juz: 30 },
  { no: 102, nama: "At-Takasur", ayat: 8, juz: 30 },
  { no: 103, nama: "Al-'Asr", ayat: 3, juz: 30 },
  { no: 104, nama: "Al-Humazah", ayat: 9, juz: 30 },
  { no: 105, nama: "Al-Fil", ayat: 5, juz: 30 },
  { no: 106, nama: "Quraisy", ayat: 4, juz: 30 },
  { no: 107, nama: "Al-Ma'un", ayat: 7, juz: 30 },
  { no: 108, nama: "Al-Kausar", ayat: 3, juz: 30 },
  { no: 109, nama: "Al-Kafirun", ayat: 6, juz: 30 },
  { no: 110, nama: "An-Nasr", ayat: 3, juz: 30 },
  { no: 111, nama: "Al-Lahab", ayat: 5, juz: 30 },
  { no: 112, nama: "Al-Ikhlas", ayat: 4, juz: 30 },
  { no: 113, nama: "Al-Falaq", ayat: 5, juz: 30 },
  { no: 114, nama: "An-Nas", ayat: 6, juz: 30 },
  { no: 67, nama: "Al-Mulk", ayat: 30, juz: 29 },
  { no: 68, nama: "Al-Qalam", ayat: 52, juz: 29 },
  { no: 73, nama: "Al-Muzzammil", ayat: 20, juz: 29 },
  { no: 36, nama: "Yasin", ayat: 83, juz: 22 },
  { no: 55, nama: "Ar-Rahman", ayat: 78, juz: 27 },
  { no: 56, nama: "Al-Waqi'ah", ayat: 96, juz: 27 },
];

const INITIAL_USERS = [
  { id: 'u1', username: 'admin', password: '123', nama: 'Administrator Madrasah', role: 'Admin', kelasAmpu: 'Semua' },
  { id: 'u2', username: 'kepala', password: '123', nama: 'H. Ahmad Fauzi, S.Pd.I', role: 'Kepala Madrasah', kelasAmpu: 'Semua' },
  { id: 'u3', username: 'guru1', password: '123', nama: 'Ustadz Muhammad Ridwan, S.Pd', role: 'Guru', kelasAmpu: 'Kelas 1' },
  { id: 'u4', username: 'guru2', password: '123', nama: 'Ustadzah Siti Aminah, S.Pd.I', role: 'Guru', kelasAmpu: 'Kelas 2' },
  { id: 'u5', username: 'guru3', password: '123', nama: 'Ustadz Abdul Rahman, Lc', role: 'Guru', kelasAmpu: 'Kelas 3' },
  { id: 'u6', username: 'guru4', password: '123', nama: 'Ustadzah Nurul Hidayah, S.Ag', role: 'Guru', kelasAmpu: 'Kelas 4' },
  { id: 'u7', username: 'guru5', password: '123', nama: 'Ustadz Zulkifli, S.Pd', role: 'Guru', kelasAmpu: 'Kelas 5' },
  { id: 'u8', username: 'guru6', password: '123', nama: 'Ustadzah Fatimah Az-Zahra, S.Pd', role: 'Guru', kelasAmpu: 'Kelas 6' },
];

const INITIAL_GURU = [
  { id: 'g1', nip: '198501012010011001', nama: 'Ustadz Muhammad Ridwan, S.Pd', jk: 'L', noHp: '081234567801', kelasAmpu: 'Kelas 1', username: 'guru1' },
  { id: 'g2', nip: '198705122011012002', nama: 'Ustadzah Siti Aminah, S.Pd.I', jk: 'P', noHp: '081234567802', kelasAmpu: 'Kelas 2', username: 'guru2' },
  { id: 'g3', nip: '198908172014011003', nama: 'Ustadz Abdul Rahman, Lc', jk: 'L', noHp: '081234567803', kelasAmpu: 'Kelas 3', username: 'guru3' },
  { id: 'g4', nip: '199002202015012004', nama: 'Ustadzah Nurul Hidayah, S.Ag', jk: 'P', noHp: '081234567804', kelasAmpu: 'Kelas 4', username: 'guru4' },
  { id: 'g5', nip: '198811102013011005', nama: 'Ustadz Zulkifli, S.Pd', jk: 'L', noHp: '081234567805', kelasAmpu: 'Kelas 5', username: 'guru5' },
  { id: 'g6', nip: '199204152018012006', nama: 'Ustadzah Fatimah Az-Zahra, S.Pd', jk: 'P', noHp: '081234567806', kelasAmpu: 'Kelas 6', username: 'guru6' },
];

const INITIAL_KELAS = [
  { id: 'k1', namaKelas: 'Kelas 1', waliKelas: 'Ustadz Muhammad Ridwan, S.Pd', tahunAjaran: '2025/2026' },
  { id: 'k2', namaKelas: 'Kelas 2', waliKelas: 'Ustadzah Siti Aminah, S.Pd.I', tahunAjaran: '2025/2026' },
  { id: 'k3', namaKelas: 'Kelas 3', waliKelas: 'Ustadz Abdul Rahman, Lc', tahunAjaran: '2025/2026' },
  { id: 'k4', namaKelas: 'Kelas 4', waliKelas: 'Ustadzah Nurul Hidayah, S.Ag', tahunAjaran: '2025/2026' },
  { id: 'k5', namaKelas: 'Kelas 5', waliKelas: 'Ustadz Zulkifli, S.Pd', tahunAjaran: '2025/2026' },
  { id: 'k6', namaKelas: 'Kelas 6', waliKelas: 'Ustadzah Fatimah Az-Zahra, S.Pd', tahunAjaran: '2025/2026' },
];

const INITIAL_TARGET = [
  { id: 't1', kelas: 'Kelas 1', deskripsi: 'Surah-surah pendek pilihan (An-Nas s/d Ad-Duha) & Bacaan Salat', targetAyat: 120, daftarSurah: 'An-Nas - Ad-Duha' },
  { id: 't2', kelas: 'Kelas 2', deskripsi: 'Surah-surah pendek lanjutan (Al-Lail s/d Al-Buruj) & Doa Harian', targetAyat: 220, daftarSurah: 'Al-Lail - Al-Buruj' },
  { id: 't3', kelas: 'Kelas 3', deskripsi: 'Tuntas Juz 30 (Al-Insyiqaq s/d An-Naba\') & Hadis Pilihan', targetAyat: 350, daftarSurah: 'Juz 30 Lengkap' },
  { id: 't4', kelas: 'Kelas 4', deskripsi: 'Juz 29 Pilihan (Al-Mulk, Al-Qalam, Al-Muzzammil) & Murojaah Juz 30', targetAyat: 480, daftarSurah: 'Juz 30 + Juz 29 Awal' },
  { id: 't5', kelas: 'Kelas 5', deskripsi: 'Tuntas Juz 29 & Surah Pilihan (Yasin, Ar-Rahman)', targetAyat: 650, daftarSurah: 'Juz 30 + Juz 29' },
  { id: 't6', kelas: 'Kelas 6', deskripsi: 'Mutqin Juz 30 & Juz 29 + Surah Al-Waqi\'ah & Al-Mulk (Syarat Kelulusan)', targetAyat: 800, daftarSurah: 'Juz 30, 29 & Surah Pilihan' },
];

const INITIAL_SISWA = [
  { id: 's1', nisn: '018111001', nama: 'Ahmad Zaki Al-Ghifari', jk: 'L', kelas: 'Kelas 1', waliMurid: 'Bpk. Hasanuddin', noHpWali: '08190000111' },
  { id: 's2', nisn: '018111002', nama: 'Aisyah Humaira Putri', jk: 'P', kelas: 'Kelas 1', waliMurid: 'Ibu Mariam', noHpWali: '08190000112' },
  { id: 's3', nisn: '017222001', nama: 'Muhammad Fathan', jk: 'L', kelas: 'Kelas 2', waliMurid: 'Bpk. Syamsuddin', noHpWali: '08190000221' },
  { id: 's4', nisn: '017222002', nama: 'Khadijah Azzahra', jk: 'P', kelas: 'Kelas 2', waliMurid: 'Bpk. Idris', noHpWali: '08190000222' },
  { id: 's5', nisn: '016333001', nama: 'Ibrahim Khalilullah', jk: 'L', kelas: 'Kelas 3', waliMurid: 'Bpk. Lukman', noHpWali: '08190000331' },
  { id: 's6', nisn: '016333002', nama: 'Zahra Nabila', jk: 'P', kelas: 'Kelas 3', waliMurid: 'Ibu Aminah', noHpWali: '08190000332' },
  { id: 's7', nisn: '015444001', nama: 'Umar Al-Faruq', jk: 'L', kelas: 'Kelas 4', waliMurid: 'Bpk. Mansyur', noHpWali: '08190000441' },
  { id: 's8', nisn: '014555001', nama: 'Fatimah Az-Zahra', jk: 'P', kelas: 'Kelas 5', waliMurid: 'Bpk. Wahyudi', noHpWali: '08190000551' },
  { id: 's9', nisn: '013666001', nama: 'Usman Bin Affan', jk: 'L', kelas: 'Kelas 6', waliMurid: 'Bpk. Darmawan', noHpWali: '08190000661' },
  { id: 's10', nisn: '013666002', nama: 'Hafsah Binti Umar', jk: 'P', kelas: 'Kelas 6', waliMurid: 'Ibu Halimah', noHpWali: '08190000662' },
];

const todayStr = new Date().toISOString().split('T')[0];

const INITIAL_SETORAN = [
  { id: 'set1', tanggal: todayStr, siswaId: 's1', namaSiswa: 'Ahmad Zaki Al-Ghifari', kelas: 'Kelas 1', guru: 'Ustadz Muhammad Ridwan, S.Pd', jenis: 'Hafalan surah baru', juz: 30, surah: 'An-Nas', ayatMulai: 1, ayatSelesai: 6, jumlahAyat: 6, nilai: 'MUMTAZ', catatan: 'Makhraj sangat jelas dan lancar sekali' },
  { id: 'set2', tanggal: todayStr, siswaId: 's2', namaSiswa: 'Aisyah Humaira Putri', kelas: 'Kelas 1', guru: 'Ustadz Muhammad Ridwan, S.Pd', jenis: 'Hafalan surah baru', juz: 30, surah: 'Al-Falaq', ayatMulai: 1, ayatSelesai: 5, jumlahAyat: 5, nilai: 'JAYYID JIDDAN', catatan: 'Lancar, perhatikan qalqalah di akhir ayat' },
  { id: 'set3', tanggal: todayStr, siswaId: 's3', namaSiswa: 'Muhammad Fathan', kelas: 'Kelas 2', guru: 'Ustadzah Siti Aminah, S.Pd.I', jenis: 'Murojaah', juz: 30, surah: 'Ad-Duha', ayatMulai: 1, ayatSelesai: 11, jumlahAyat: 11, nilai: 'MUMTAZ', catatan: 'Hafalan kuat dan tartil' },
  { id: 'set4', tanggal: todayStr, siswaId: 's9', namaSiswa: 'Usman Bin Affan', kelas: 'Kelas 6', guru: 'Ustadzah Fatimah Az-Zahra, S.Pd', jenis: 'Hafalan surah baru', juz: 29, surah: 'Al-Mulk', ayatMulai: 1, ayatSelesai: 15, jumlahAyat: 15, nilai: 'JAYYID', catatan: 'Cukup baik, lanjutkan ayat 16-30 besok' },
  { id: 'set5', tanggal: '2026-11-28', siswaId: 's10', namaSiswa: 'Hafsah Binti Umar', kelas: 'Kelas 6', guru: 'Ustadzah Fatimah Az-Zahra, S.Pd', jenis: 'Hafalan surah baru', juz: 30, surah: "An-Naba'", ayatMulai: 1, ayatSelesai: 40, jumlahAyat: 40, nilai: 'MUMTAZ', catatan: 'Lulus ujian Juz 30 dengan sempurna' },
  { id: 'set6', tanggal: '2026-11-29', siswaId: 's5', namaSiswa: 'Ibrahim Khalilullah', kelas: 'Kelas 3', guru: 'Ustadz Abdul Rahman, Lc', jenis: 'Hafalan surah baru', juz: 30, surah: "Al-A'la", ayatMulai: 1, ayatSelesai: 19, jumlahAyat: 19, nilai: 'MENGULANG', catatan: 'Masih tertukar di ayat 10-14, harap diulang besok' },
];

// ============================================================================
// KOMPONEN UTAMA APLIKASI
// ============================================================================
export default function App() {
  // State Autentikasi Firebase & Pengguna Aplikasi
  const [fbUser, setFbUser] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);
  const [loginForm, setLoginForm] = useState({ username: '', password: '' });
  const [loginError, setLoginError] = useState('');

  // State Database Utama (Tersinkronisasi dengan Firestore)
  const [usersList, setUsersList] = useState([]);
  const [guruList, setGuruList] = useState([]);
  const [siswaList, setSiswaList] = useState([]);
  const [kelasList, setKelasList] = useState([]);
  const [targetList, setTargetList] = useState([]);
  const [setoranList, setSetoranList] = useState([]);
  const [riwayatLog, setRiwayatLog] = useState([]);
  const [schoolSettings, setSchoolSettings] = useState({
    namaMadrasah: 'MI PLUS MUHAMMADIYAH UTAN',
    alamat: 'Jl. Pendidikan No. 45, Kec. Utan, Kab. Sumbawa, NTB',
    npsn: '60721988',
    kepalaMadrasah: 'H. Ahmad Fauzi, S.Pd.I',
    nipKepala: '197504122000031002',
    tahunAjaran: '2025/2026',
    semester: 'Ganjil'
  });

  // State UI & Navigasi
  const [activeMenu, setActiveMenu] = useState('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [loadingData, setLoadingData] = useState(true);
  const [toast, setToast] = useState(null);
  const [confirmModal, setConfirmModal] = useState(null);
  const [selectedSiswaDetail, setSelectedSiswaDetail] = useState(null);

  // Tampilkan notifikasi ramah pengguna (pengganti alert)
  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  // --------------------------------------------------------------------------
  // 1. INISIALISASI AUTENTIKASI FIREBASE (RULE 3)
  // --------------------------------------------------------------------------
  useEffect(() => {
    const initAuth = async () => {
      try {
        if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
          await signInWithCustomToken(auth, __initial_auth_token);
        } else {
          await signInAnonymously(auth);
        }
      } catch (err) {
        console.error("Auth error:", err);
      }
    };
    initAuth();
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setFbUser(user);
    });
    return () => unsubscribe();
  }, []);

  // --------------------------------------------------------------------------
  // 2. SINKRONISASI DATA REALTIME FIRESTORE & AUTO-SEED DATA AWAL
  // --------------------------------------------------------------------------
  useEffect(() => {
    if (!fbUser) return;

    const baseCol = (name) => collection(db, 'artifacts', appId, 'public', 'data', name);

    // Fungsi helper untuk seed data jika koleksi masih kosong
    const seedIfEmpty = async (colName, snapshot, initialData) => {
      if (snapshot.empty) {
        const batch = writeBatch(db);
        initialData.forEach((item) => {
          const docRef = doc(db, 'artifacts', appId, 'public', 'data', colName, item.id);
          batch.set(docRef, item);
        });
        await batch.commit();
      }
    };

    const unsubUsers = onSnapshot(baseCol('users'), (snap) => {
      if (snap.empty) {
        seedIfEmpty('users', snap, INITIAL_USERS);
      } else {
        setUsersList(snap.docs.map(d => ({ id: d.id, ...d.data() })));
      }
    }, (err) => console.error("Users listener error:", err));

    const unsubGuru = onSnapshot(baseCol('guru'), (snap) => {
      if (snap.empty) {
        seedIfEmpty('guru', snap, INITIAL_GURU);
      } else {
        setGuruList(snap.docs.map(d => ({ id: d.id, ...d.data() })));
      }
    }, (err) => console.error("Guru listener error:", err));

    const unsubKelas = onSnapshot(baseCol('kelas'), (snap) => {
      if (snap.empty) {
        seedIfEmpty('kelas', snap, INITIAL_KELAS);
      } else {
        const data = snap.docs.map(d => ({ id: d.id, ...d.data() }));
        data.sort((a, b) => a.namaKelas.localeCompare(b.namaKelas));
        setKelasList(data);
      }
    }, (err) => console.error("Kelas listener error:", err));

    const unsubTarget = onSnapshot(baseCol('target_hafalan'), (snap) => {
      if (snap.empty) {
        seedIfEmpty('target_hafalan', snap, INITIAL_TARGET);
      } else {
        const data = snap.docs.map(d => ({ id: d.id, ...d.data() }));
        data.sort((a, b) => a.kelas.localeCompare(b.kelas));
        setTargetList(data);
      }
    }, (err) => console.error("Target listener error:", err));

    const unsubSiswa = onSnapshot(baseCol('siswa'), (snap) => {
      if (snap.empty) {
        seedIfEmpty('siswa', snap, INITIAL_SISWA);
      } else {
        const data = snap.docs.map(d => ({ id: d.id, ...d.data() }));
        data.sort((a, b) => a.nama.localeCompare(b.nama));
        setSiswaList(data);
      }
    }, (err) => console.error("Siswa listener error:", err));

    const unsubSetoran = onSnapshot(baseCol('setoran_hafalan'), (snap) => {
      if (snap.empty) {
        seedIfEmpty('setoran_hafalan', snap, INITIAL_SETORAN);
      } else {
        const data = snap.docs.map(d => ({ id: d.id, ...d.data() }));
        data.sort((a, b) => b.tanggal.localeCompare(a.tanggal));
        setSetoranList(data);
      }
      setLoadingData(false);
    }, (err) => {
      console.error("Setoran listener error:", err);
      setLoadingData(false);
    });

    const unsubRiwayat = onSnapshot(baseCol('riwayat_hafalan'), (snap) => {
      const data = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      data.sort((a, b) => (b.waktu || '').localeCompare(a.waktu || ''));
      setRiwayatLog(data.slice(0, 100));
    }, (err) => console.error("Riwayat listener error:", err));

    const unsubSettings = onSnapshot(doc(db, 'artifacts', appId, 'public', 'data', 'settings', 'general'), (docSnap) => {
      if (docSnap.exists()) {
        setSchoolSettings(prev => ({ ...prev, ...docSnap.data() }));
      }
    }, (err) => console.error("Settings listener error:", err));

    return () => {
      unsubUsers();
      unsubGuru();
      unsubKelas();
      unsubTarget();
      unsubSiswa();
      unsubSetoran();
      unsubRiwayat();
      unsubSettings();
    };
  }, [fbUser]);

  // Catat Log Aktivitas ke Riwayat_Hafalan
  const catatLogAktivitas = async (aksi, detail) => {
    if (!fbUser) return;
    try {
      await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'riwayat_hafalan'), {
        waktu: new Date().toISOString(),
        pengguna: currentUser?.nama || 'Sistem',
        role: currentUser?.role || 'System',
        aksi,
        detail
      });
    } catch (e) {
      console.error("Gagal mencatat log:", e);
    }
  };

  // --------------------------------------------------------------------------
  // 3. FILTER DATA BERDASARKAN HAK AKSES PENGGUNA
  // --------------------------------------------------------------------------
  const accessibleSiswa = useMemo(() => {
    if (!currentUser) return [];
    if (currentUser.role === 'Guru' && currentUser.kelasAmpu && currentUser.kelasAmpu !== 'Semua') {
      return siswaList.filter(s => s.kelas === currentUser.kelasAmpu);
    }
    return siswaList;
  }, [siswaList, currentUser]);

  const accessibleSetoran = useMemo(() => {
    if (!currentUser) return [];
    if (currentUser.role === 'Guru' && currentUser.kelasAmpu && currentUser.kelasAmpu !== 'Semua') {
      return setoranList.filter(s => s.kelas === currentUser.kelasAmpu);
    }
    return setoranList;
  }, [setoranList, currentUser]);

  // --------------------------------------------------------------------------
  // 4. HANDLER LOGIN & LOGOUT
  // --------------------------------------------------------------------------
  const handleLogin = (e) => {
    e.preventDefault();
    const listToCheck = usersList.length > 0 ? usersList : INITIAL_USERS;
    const found = listToCheck.find(
      u => u.username.toLowerCase() === loginForm.username.trim().toLowerCase() && u.password === loginForm.password
    );
    if (found) {
      setCurrentUser(found);
      setLoginError('');
      setActiveMenu('dashboard');
      showToast(`Selamat datang, ${found.nama}!`);
    } else {
      setLoginError('Username atau password salah. Silakan periksa kembali.');
    }
  };

  const handleQuickLogin = (userObj) => {
    setCurrentUser(userObj);
    setLoginError('');
    setActiveMenu('dashboard');
    showToast(`Login berhasil sebagai ${userObj.role}: ${userObj.nama}`);
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setSelectedSiswaDetail(null);
    setLoginForm({ username: '', password: '' });
  };

  // --------------------------------------------------------------------------
  // 5. HALAMAN LOGIN (JIKA BELUM LOGIN)
  // --------------------------------------------------------------------------
  if (!currentUser) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-800 via-emerald-700 to-teal-900 flex flex-col justify-center items-center p-4">
        <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl overflow-hidden border border-emerald-100">
          {/* Header Madrasah */}
          <div className="bg-emerald-700 text-white p-6 text-center relative overflow-hidden">
            <div className="w-16 h-16 bg-white/15 backdrop-blur-sm rounded-2xl mx-auto flex items-center justify-center mb-3 border border-white/25 shadow-inner">
              <BookOpen className="w-9 h-9 text-white" />
            </div>
            <h1 className="text-lg font-bold tracking-wide uppercase leading-snug">
              Sistem Informasi Setoran Hafalan Al-Qur'an
            </h1>
            <p className="text-emerald-100 text-sm font-semibold mt-1">
              {schoolSettings.namaMadrasah}
            </p>
          </div>

          {/* Form Login */}
          <form onSubmit={handleLogin} className="p-6 space-y-4">
            {loginError && (
              <div className="bg-red-50 border-l-4 border-red-500 text-red-700 p-3 rounded text-sm flex items-center gap-2">
                <AlertCircle className="w-5 h-5 shrink-0" />
                <span>{loginError}</span>
              </div>
            )}

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Username</label>
              <input
                type="text"
                required
                placeholder="Masukkan username (contoh: admin / guru1)"
                value={loginForm.username}
                onChange={(e) => setLoginForm({ ...loginForm, username: e.target.value })}
                className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none text-base"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Password</label>
              <input
                type="password"
                required
                placeholder="Masukkan password"
                value={loginForm.password}
                onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none text-base"
              />
            </div>

            <button
              type="submit"
              className="w-full bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white font-bold py-3.5 px-4 rounded-xl shadow-lg shadow-emerald-600/30 transition text-base flex items-center justify-center gap-2"
            >
              <Shield className="w-5 h-5" />
              MASUK KE APLIKASI
            </button>

            {/* Tombol Login Cepat untuk Kemudahan Guru & Pengujian */}
            <div className="pt-4 border-t border-gray-100">
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider text-center mb-2.5">
                Login Cepat (Klik Sesuai Jabatan)
              </p>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => handleQuickLogin((usersList.length ? usersList : INITIAL_USERS).find(u => u.role === 'Admin') || INITIAL_USERS[0])}
                  className="py-2 px-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 rounded-lg text-xs font-bold transition text-center"
                >
                  Admin
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickLogin((usersList.length ? usersList : INITIAL_USERS).find(u => u.role === 'Guru') || INITIAL_USERS[2])}
                  className="py-2 px-2 bg-teal-50 hover:bg-teal-100 text-teal-800 border border-teal-200 rounded-lg text-xs font-bold transition text-center"
                >
                  Guru Kelas 1
                </button>
                <button
                  type="button"
                  onClick={() => handleQuickLogin((usersList.length ? usersList : INITIAL_USERS).find(u => u.role === 'Kepala Madrasah') || INITIAL_USERS[1])}
                  className="py-2 px-2 bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 rounded-lg text-xs font-bold transition text-center"
                >
                  Kepala MI
                </button>
              </div>
              <p className="text-[11px] text-gray-400 text-center mt-2">
                Password standar semua akun awal: <span className="font-mono font-bold text-gray-600">123</span>
              </p>
            </div>
          </form>
        </div>
        <p className="text-emerald-100/80 text-xs mt-6 text-center">
          &copy; {new Date().getFullYear()} {schoolSettings.namaMadrasah} &bull; Database Cloud Aktif
        </p>
      </div>
    );
  }

  // --------------------------------------------------------------------------
  // 6. KONFIGURASI MENU NAVIGASI SESUAI HAK AKSES
  // --------------------------------------------------------------------------
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, roles: ['Admin', 'Guru', 'Kepala Madrasah'] },
    { id: 'input_setoran', label: 'Input Setoran Hafalan', icon: PlusCircle, roles: ['Admin', 'Guru'] },
    { id: 'riwayat_setoran', label: 'Riwayat Setoran', icon: History, roles: ['Admin', 'Guru', 'Kepala Madrasah'] },
    { id: 'rekap_hafalan', label: 'Rekap Hafalan', icon: BarChart3, roles: ['Admin', 'Guru', 'Kepala Madrasah'] },
    { id: 'data_siswa', label: 'Data Siswa', icon: Users, roles: ['Admin', 'Guru', 'Kepala Madrasah'] },
    { id: 'data_guru', label: 'Data Guru', icon: UserCheck, roles: ['Admin', 'Kepala Madrasah'] },
    { id: 'data_kelas', label: 'Data Kelas', icon: BookOpen, roles: ['Admin', 'Kepala Madrasah'] },
    { id: 'target_hafalan', label: 'Target Hafalan', icon: Target, roles: ['Admin', 'Guru', 'Kepala Madrasah'] },
    { id: 'laporan', label: 'Laporan & Cetak', icon: FileText, roles: ['Admin', 'Guru', 'Kepala Madrasah'] },
    { id: 'pengaturan', label: 'Pengaturan & Backup', icon: Settings, roles: ['Admin'] },
  ].filter(item => item.roles.includes(currentUser.role));

  // --------------------------------------------------------------------------
  // 7. RENDER LAYOUT UTAMA APLIKASI
  // --------------------------------------------------------------------------
  return (
    <div className="min-h-screen bg-gray-50 text-gray-800 flex flex-col md:flex-row font-sans">
      {/* Global Print Style untuk Cetak Laporan Bersih */}
      <style>{`
        @media print {
          .no-print { display: none !important; }
          .print-only { display: block !important; }
          body { background: white !important; }
          .print-area { width: 100% !important; margin: 0 !important; padding: 0 !important; box-shadow: none !important; }
        }
      `}</style>

      {/* Toast Notification */}
      {toast && (
        <div className={`no-print fixed top-4 right-4 z-50 px-5 py-3.5 rounded-xl shadow-xl text-white font-medium flex items-center gap-3 animate-bounce ${
          toast.type === 'error' ? 'bg-red-600' : 'bg-emerald-600'
        }`}>
          {toast.type === 'error' ? <AlertCircle className="w-5 h-5" /> : <CheckCircle className="w-5 h-5" />}
          <span>{toast.message}</span>
        </div>
      )}

      {/* Custom Confirmation Modal */}
      {confirmModal && (
        <div className="no-print fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-gray-100">
            <h3 className="text-lg font-bold text-gray-900 mb-2">{confirmModal.title}</h3>
            <p className="text-gray-600 text-sm mb-6">{confirmModal.message}</p>
            <div className="flex justify-end gap-3">
              <button
                onClick={() => setConfirmModal(null)}
                className="px-4 py-2.5 rounded-xl border border-gray-300 text-gray-700 font-semibold hover:bg-gray-50"
              >
                Batal
              </button>
              <button
                onClick={() => {
                  confirmModal.onConfirm();
                  setConfirmModal(null);
                }}
                className="px-4 py-2.5 rounded-xl bg-red-600 text-white font-semibold hover:bg-red-700"
              >
                Ya, Lanjutkan
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Header */}
      <header className="no-print md:hidden bg-emerald-700 text-white px-4 py-3 flex items-center justify-between sticky top-0 z-30 shadow-md">
        <div className="flex items-center gap-2.5">
          <div className="bg-white/20 p-1.5 rounded-lg">
            <BookOpen className="w-6 h-6" />
          </div>
          <div>
            <h1 className="font-bold text-sm leading-tight">TAHFIDZ MI PLUS</h1>
            <p className="text-[11px] text-emerald-100">Muhammadiyah Utan</p>
          </div>
        </div>
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="p-2 rounded-lg bg-emerald-600 hover:bg-emerald-500"
          aria-label="Menu"
        >
          {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </header>

      {/* Sidebar Navigasi */}
      <aside className={`no-print fixed md:static inset-y-0 left-0 z-40 w-72 bg-emerald-800 text-white flex flex-col transition-transform duration-200 ease-in-out shadow-xl ${
        mobileMenuOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
      }`}>
        {/* Brand Logo */}
        <div className="p-5 border-b border-emerald-700/80 flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-white text-emerald-700 flex items-center justify-center shadow-md shrink-0">
            <BookOpen className="w-6 h-6" />
          </div>
          <div>
            <h2 className="font-extrabold text-sm tracking-wide leading-tight">SETORAN HAFALAN</h2>
            <p className="text-xs text-emerald-200 font-medium mt-0.5">MI Plus Muhammadiyah Utan</p>
          </div>
        </div>

        {/* Info User Aktif */}
        <div className="px-5 py-3.5 bg-emerald-900/50 border-b border-emerald-700/60">
          <p className="text-xs text-emerald-300 uppercase font-semibold tracking-wider">{currentUser.role}</p>
          <p className="font-bold text-sm truncate mt-0.5">{currentUser.nama}</p>
          {currentUser.role === 'Guru' && (
            <span className="inline-block mt-1 text-[11px] bg-emerald-600 px-2 py-0.5 rounded-full text-white font-medium">
              Pengampu: {currentUser.kelasAmpu}
            </span>
          )}
        </div>

        {/* Daftar Menu */}
        <nav className="flex-1 overflow-y-auto py-3 px-3 space-y-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeMenu === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setActiveMenu(item.id);
                  setSelectedSiswaDetail(null);
                  setMobileMenuOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-left font-semibold text-sm transition ${
                  isActive
                    ? 'bg-white text-emerald-800 shadow-md'
                    : 'text-emerald-100 hover:bg-emerald-700/70 hover:text-white'
                }`}
              >
                <Icon className={`w-5 h-5 shrink-0 ${isActive ? 'text-emerald-600' : 'text-emerald-300'}`} />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Tombol Logout */}
        <div className="p-4 border-t border-emerald-700/80">
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-red-600/90 hover:bg-red-600 text-white font-bold text-sm transition shadow"
          >
            <LogOut className="w-4 h-4" />
            Keluar Aplikasi
          </button>
        </div>
      </aside>

      {/* Backdrop Mobile Menu */}
      {mobileMenuOpen && (
        <div 
          onClick={() => setMobileMenuOpen(false)} 
          className="no-print fixed inset-0 bg-black/40 z-30 md:hidden"
        />
      )}

      {/* Konten Utama */}
      <main className="flex-1 p-4 md:p-7 overflow-x-hidden max-w-full">
        {loadingData ? (
          <div className="h-64 flex flex-col items-center justify-center text-emerald-700">
            <div className="w-10 h-10 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin mb-3"></div>
            <p className="font-semibold">Memuat Database Madrasah...</p>
          </div>
        ) : (
          <>
            {activeMenu === 'dashboard' && (
              <DashboardView
                currentUser={currentUser}
                siswaList={accessibleSiswa}
                allSiswa={siswaList}
                guruList={guruList}
                kelasList={kelasList}
                setoranList={accessibleSetoran}
                allSetoran={setoranList}
                targetList={targetList}
                onNavigate={setActiveMenu}
                onViewSiswa={(siswa) => {
                  setSelectedSiswaDetail(siswa);
                  setActiveMenu('rekap_hafalan');
                }}
              />
            )}

            {activeMenu === 'input_setoran' && (
              <InputSetoranView
                currentUser={currentUser}
                siswaList={accessibleSiswa}
                guruList={guruList}
                onSuccess={(msg) => {
                  showToast(msg);
                  setActiveMenu('riwayat_setoran');
                }}
                onError={(msg) => showToast(msg, 'error')}
                catatLog={catatLogAktivitas}
              />
            )}

            {activeMenu === 'riwayat_setoran' && (
              <RiwayatSetoranView
                currentUser={currentUser}
                setoranList={accessibleSetoran}
                kelasList={kelasList}
                onToast={showToast}
                onConfirm={setConfirmModal}
                catatLog={catatLogAktivitas}
              />
            )}

            {activeMenu === 'rekap_hafalan' && (
              <RekapHafalanView
                siswaList={accessibleSiswa}
                setoranList={accessibleSetoran}
                targetList={targetList}
                kelasList={kelasList}
                selectedSiswa={selectedSiswaDetail}
                setSelectedSiswa={setSelectedSiswaDetail}
                schoolSettings={schoolSettings}
              />
            )}

            {activeMenu === 'data_siswa' && (
              <DataSiswaView
                currentUser={currentUser}
                siswaList={accessibleSiswa}
                kelasList={kelasList}
                onToast={showToast}
                onConfirm={setConfirmModal}
                catatLog={catatLogAktivitas}
                onViewRekap={(siswa) => {
                  setSelectedSiswaDetail(siswa);
                  setActiveMenu('rekap_hafalan');
                }}
              />
            )}

            {activeMenu === 'data_guru' && (
              <DataGuruView
                currentUser={currentUser}
                guruList={guruList}
                kelasList={kelasList}
                onToast={showToast}
                onConfirm={setConfirmModal}
                catatLog={catatLogAktivitas}
              />
            )}

            {activeMenu === 'data_kelas' && (
              <DataKelasView
                currentUser={currentUser}
                kelasList={kelasList}
                guruList={guruList}
                siswaList={siswaList}
                onToast={showToast}
                onConfirm={setConfirmModal}
                catatLog={catatLogAktivitas}
              />
            )}

            {activeMenu === 'target_hafalan' && (
              <TargetHafalanView
                currentUser={currentUser}
                targetList={targetList}
                onToast={showToast}
                catatLog={catatLogAktivitas}
              />
            )}

            {activeMenu === 'laporan' && (
              <LaporanView
                currentUser={currentUser}
                siswaList={accessibleSiswa}
                guruList={guruList}
                kelasList={kelasList}
                setoranList={accessibleSetoran}
                targetList={targetList}
                schoolSettings={schoolSettings}
                onToast={showToast}
              />
            )}

            {activeMenu === 'pengaturan' && (
              <PengaturanBackupView
                schoolSettings={schoolSettings}
                usersList={usersList}
                allData={{
                  users: usersList,
                  guru: guruList,
                  siswa: siswaList,
                  kelas: kelasList,
                  target_hafalan: targetList,
                  setoran_hafalan: setoranList,
                }}
                riwayatLog={riwayatLog}
                onToast={showToast}
                onConfirm={setConfirmModal}
                catatLog={catatLogAktivitas}
              />
            )}
          </>
        )}
      </main>
    </div>
  );
}

// ============================================================================
// KOMPONEN 1: DASHBOARD UTAMA
// ============================================================================
function DashboardView({ currentUser, siswaList, guruList, kelasList, setoranList, targetList, onNavigate, onViewSiswa }) {
  const today = new Date().toISOString().split('T')[0];

  const stats = useMemo(() => {
    const setoranHariIni = setoranList.filter(s => s.tanggal === today);
    const siswaSudahSetorIds = new Set(setoranHariIni.map(s => s.siswaId));
    const sudahSetorCount = siswaList.filter(s => siswaSudahSetorIds.has(s.id)).length;
    const belumSetorCount = Math.max(0, siswaList.length - sudahSetorCount);

    // Data grafik perkembangan hafalan tiap kelas (rata-rata persentase target)
    const chartData = kelasList.map(k => {
      const siswaKelas = siswaList.filter(s => s.kelas === k.namaKelas);
      const targetObj = targetList.find(t => t.kelas === k.namaKelas);
      const targetAyat = targetObj ? Number(targetObj.targetAyat) : 100;

      if (siswaKelas.length === 0) {
        return { name: k.namaKelas, persentase: 0, totalSetoran: 0 };
      }

      let totalPersen = 0;
      siswaKelas.forEach(sw => {
        const ayatSiswa = setoranList
          .filter(st => st.siswaId === sw.id && st.nilai !== 'MENGULANG')
          .reduce((acc, cur) => acc + (Number(cur.jumlahAyat) || 0), 0);
        const p = Math.min(100, Math.round((ayatSiswa / targetAyat) * 100));
        totalPersen += p;
      });

      const totalSetoranKelas = setoranList.filter(st => st.kelas === k.namaKelas).length;

      return {
        name: k.namaKelas,
        persentase: Math.round(totalPersen / siswaKelas.length),
        totalSetoran: totalSetoranKelas
      };
    });

    return {
      totalSiswa: siswaList.length,
      totalGuru: guruList.length,
      totalKelas: kelasList.length,
      setoranHariIniCount: setoranHariIni.length,
      sudahSetorCount,
      belumSetorCount,
      chartData
    };
  }, [siswaList, guruList, kelasList, setoranList, targetList, today]);

  return (
    <div className="space-y-6">
      {/* Banner Sambutan & Tombol Cepat */}
      <div className="bg-gradient-to-r from-emerald-700 to-teal-600 rounded-2xl p-6 text-white shadow-lg flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-xl md:text-2xl font-extrabold">Assalamu'alaikum, {currentUser.nama}</h1>
          <p className="text-emerald-100 text-sm mt-1">
            Pantau perkembangan hafalan Al-Qur'an siswa {currentUser.role === 'Guru' ? `(${currentUser.kelasAmpu})` : 'Kelas 1 - 6'} dengan mudah.
          </p>
        </div>
        {(currentUser.role === 'Admin' || currentUser.role === 'Guru') && (
          <button
            onClick={() => onNavigate('input_setoran')}
            className="bg-white text-emerald-800 hover:bg-emerald-50 font-extrabold px-5 py-3.5 rounded-xl shadow-md flex items-center justify-center gap-2 text-sm md:text-base shrink-0 transition"
          >
            <PlusCircle className="w-5 h-5 text-emerald-600" />
            INPUT SETORAN BARU
          </button>
        )}
      </div>

      {/* Kartu Statistik Utama */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        <StatCard title="Jumlah Seluruh Siswa" value={stats.totalSiswa} unit="Siswa" icon={Users} color="emerald" />
        <StatCard title="Jumlah Guru Tahfidz" value={stats.totalGuru} unit="Guru" icon={UserCheck} color="teal" />
        <StatCard title="Jumlah Rombel Kelas" value={stats.totalKelas} unit="Kelas" icon={BookOpen} color="cyan" />
        <StatCard title="Setoran Hari Ini" value={stats.setoranHariIniCount} unit="Setoran" icon={Award} color="amber" />
        <StatCard title="Sudah Setor Hari Ini" value={stats.sudahSetorCount} unit="Siswa" icon={CheckCircle} color="green" />
        <StatCard title="Belum Setor Hari Ini" value={stats.belumSetorCount} unit="Siswa" icon={Clock} color="rose" />
      </div>

      {/* Grafik & Daftar Setoran Terbaru */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Grafik Perkembangan Hafalan Per Kelas */}
        <div className="lg:col-span-7 bg-white p-5 rounded-2xl shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-bold text-gray-800 text-base md:text-lg">Grafik Pencapaian Target Hafalan (%)</h2>
              <p className="text-xs text-gray-500">Rata-rata persentase pencapaian target per kelas</p>
            </div>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.chartData} margin={{ top: 10, right: 10, left: -15, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                <XAxis dataKey="name" tick={{ fontSize: 12, fontWeight: 600 }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} unit="%" />
                <Tooltip 
                  formatter={(value) => [`${value}% Tercapai`, 'Rata-rata Target']}
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                />
                <Bar dataKey="persentase" radius={[8, 8, 0, 0]} maxBarSize={48}>
                  {stats.chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.persentase >= 70 ? '#059669' : entry.persentase >= 40 ? '#10b981' : '#34d399'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Daftar Setoran Terbaru */}
        <div className="lg:col-span-5 bg-white p-5 rounded-2xl shadow-sm border border-gray-100 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-gray-800 text-base md:text-lg">Setoran Terbaru</h2>
            <button 
              onClick={() => onNavigate('riwayat_setoran')}
              className="text-xs font-bold text-emerald-600 hover:underline flex items-center gap-1"
            >
              Lihat Semua <ChevronRight className="w-4 h-4" />
            </button>
          </div>
          <div className="space-y-3 flex-1 overflow-y-auto max-h-72 pr-1">
            {setoranList.length === 0 ? (
              <p className="text-sm text-gray-400 text-center py-8">Belum ada data setoran.</p>
            ) : (
              setoranList.slice(0, 6).map((item) => (
                <div key={item.id} className="p-3 rounded-xl bg-gray-50 hover:bg-emerald-50/50 border border-gray-100 flex items-center justify-between gap-2 transition">
                  <div className="min-w-0">
                    <p className="font-bold text-sm text-gray-800 truncate">{item.namaSiswa}</p>
                    <p className="text-xs text-gray-500">
                      {item.kelas} &bull; <span className="font-semibold text-emerald-700">{item.surah}</span> (Ayat {item.ayatMulai}-{item.ayatSelesai})
                    </p>
                    <p className="text-[11px] text-gray-400 mt-0.5">{item.tanggal} &bull; {item.jenis}</p>
                  </div>
                  <NilaiBadge nilai={item.nilai} />
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ title, value, unit, icon: Icon, color }) {
  const colorMap = {
    emerald: 'bg-emerald-50 text-emerald-600 border-emerald-100',
    teal: 'bg-teal-50 text-teal-600 border-teal-100',
    cyan: 'bg-cyan-50 text-cyan-600 border-cyan-100',
    amber: 'bg-amber-50 text-amber-600 border-amber-100',
    green: 'bg-green-50 text-green-600 border-green-100',
    rose: 'bg-rose-50 text-rose-600 border-rose-100',
  };
  return (
    <div className="bg-white p-4 md:p-5 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4">
      <div className={`w-12 h-12 md:w-14 md:h-14 rounded-2xl flex items-center justify-center shrink-0 border ${colorMap[color]}`}>
        <Icon className="w-6 h-6 md:w-7 md:h-7" />
      </div>
      <div>
        <p className="text-xs md:text-sm font-medium text-gray-500">{title}</p>
        <p className="text-xl md:text-2xl font-extrabold text-gray-900 mt-0.5">
          {value} <span className="text-xs font-semibold text-gray-400">{unit}</span>
        </p>
      </div>
    </div>
  );
}

function NilaiBadge({ nilai }) {
  if (nilai === 'MUMTAZ') {
    return <span className="px-2.5 py-1 rounded-lg text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-200 shrink-0">MUMTAZ</span>;
  }
  if (nilai === 'JAYYID JIDDAN') {
    return <span className="px-2.5 py-1 rounded-lg text-xs font-bold bg-green-100 text-green-800 border border-green-200 shrink-0">JAYYID JIDDAN</span>;
  }
  if (nilai === 'JAYYID') {
    return <span className="px-2.5 py-1 rounded-lg text-xs font-bold bg-amber-100 text-amber-800 border border-amber-200 shrink-0">JAYYID</span>;
  }
  return <span className="px-2.5 py-1 rounded-lg text-xs font-bold bg-red-100 text-red-800 border border-red-200 shrink-0">MENGULANG</span>;
}

// ============================================================================
// KOMPONEN 2: INPUT SETORAN HAFALAN (OPTIMAL UNTUK HP & GURU)
// ============================================================================
function InputSetoranView({ currentUser, siswaList, guruList, onSuccess, onError, catatLog }) {
  const [formData, setFormData] = useState({
    tanggal: new Date().toISOString().split('T')[0],
    siswaId: '',
    kelas: '',
    guru: currentUser.role === 'Guru' ? currentUser.nama : (guruList[0]?.nama || currentUser.nama),
    jenis: 'Hafalan surah baru',
    juz: 30,
    surah: 'An-Nas',
    ayatMulai: 1,
    ayatSelesai: 6,
    nilai: 'MUMTAZ',
    catatan: ''
  });
  const [saving, setSaving] = useState(false);

  // Otomatis update kelas saat siswa dipilih
  const handleSelectSiswa = (siswaId) => {
    const sw = siswaList.find(s => s.id === siswaId);
    setFormData(prev => ({
      ...prev,
      siswaId,
      kelas: sw ? sw.kelas : ''
    }));
  };

  // Otomatis sesuaikan juz & batas ayat saat surah dipilih
  const handleSelectSurah = (namaSurah) => {
    const sObj = DAFTAR_SURAH.find(s => s.nama === namaSurah);
    setFormData(prev => ({
      ...prev,
      surah: namaSurah,
      juz: sObj ? sObj.juz : prev.juz,
      ayatMulai: 1,
      ayatSelesai: sObj ? sObj.ayat : 1
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.siswaId) {
      onError('Silakan pilih nama siswa terlebih dahulu!');
      return;
    }
    const mulai = Number(formData.ayatMulai) || 1;
    const selesai = Number(formData.ayatSelesai) || mulai;
    if (selesai < mulai) {
      onError('Ayat sampai tidak boleh lebih kecil dari ayat mulai.');
      return;
    }

    const sw = siswaList.find(s => s.id === formData.siswaId);
    const jumlahAyat = (selesai - mulai) + 1;

    setSaving(true);
    try {
      const payload = {
        tanggal: formData.tanggal,
        siswaId: formData.siswaId,
        namaSiswa: sw ? sw.nama : 'Siswa',
        kelas: formData.kelas,
        guru: formData.guru,
        jenis: formData.jenis,
        juz: Number(formData.juz),
        surah: formData.surah,
        ayatMulai: mulai,
        ayatSelesai: selesai,
        jumlahAyat,
        nilai: formData.nilai,
        catatan: formData.catatan.trim() || '-'
      };

      await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'setoran_hafalan'), payload);
      await catatLog('Input Setoran', `${payload.namaSiswa} (${payload.kelas}) - ${payload.surah} Ayat ${mulai}-${selesai} [${payload.nilai}]`);
      onSuccess(`Setoran hafalan ${payload.namaSiswa} berhasil disimpan!`);
    } catch (err) {
      console.error(err);
      onError('Gagal menyimpan setoran. Periksa koneksi internet.');
    } finally {
      setSaving(false);
    }
  };

  const nilaiOptions = [
    { val: 'MUMTAZ', label: 'MUMTAZ', desc: 'Sangat Baik', color: 'border-emerald-500 bg-emerald-50 text-emerald-900' },
    { val: 'JAYYID JIDDAN', label: 'JAYYID JIDDAN', desc: 'Baik Sekali', color: 'border-green-500 bg-green-50 text-green-900' },
    { val: 'JAYYID', label: 'JAYYID', desc: 'Baik', color: 'border-amber-500 bg-amber-50 text-amber-900' },
    { val: 'MENGULANG', label: 'MENGULANG', desc: 'Perlu Perbaikan', color: 'border-red-500 bg-red-50 text-red-900' },
  ];

  return (
    <div className="max-w-3xl mx-auto">
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="bg-emerald-700 text-white p-5">
          <h1 className="text-lg md:text-xl font-extrabold flex items-center gap-2">
            <PlusCircle className="w-6 h-6" />
            Formulir Input Setoran Hafalan
          </h1>
          <p className="text-emerald-100 text-xs md:text-sm mt-1">
            Isi data setoran hafalan siswa dengan cepat dan mudah.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="p-5 md:p-6 space-y-5">
          {/* Baris 1: Tanggal & Nama Siswa */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1.5">Tanggal Setoran</label>
              <input
                type="date"
                required
                value={formData.tanggal}
                onChange={(e) => setFormData({ ...formData, tanggal: e.target.value })}
                className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-emerald-500 outline-none text-base bg-gray-50 font-medium"
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1.5">Nama Siswa *</label>
              <select
                required
                value={formData.siswaId}
                onChange={(e) => handleSelectSiswa(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-emerald-500 outline-none text-base bg-white font-medium"
              >
                <option value="">-- Pilih Nama Siswa --</option>
                {siswaList.map(s => (
                  <option key={s.id} value={s.id}>{s.nama} ({s.kelas})</option>
                ))}
              </select>
            </div>
          </div>

          {/* Baris 2: Kelas (Otomatis) & Guru Penguji */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1.5">Kelas (Otomatis)</label>
              <input
                type="text"
                readOnly
                placeholder="Otomatis terisi saat memilih siswa"
                value={formData.kelas}
                className="w-full px-4 py-3 rounded-xl border border-gray-200 bg-emerald-50/70 text-emerald-900 font-bold outline-none text-base"
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1.5">Nama Guru Penguji</label>
              <select
                value={formData.guru}
                onChange={(e) => setFormData({ ...formData, guru: e.target.value })}
                className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-emerald-500 outline-none text-base bg-white"
              >
                {currentUser.role === 'Guru' && (
                  <option value={currentUser.nama}>{currentUser.nama}</option>
                )}
                {guruList.map(g => (
                  <option key={g.id} value={g.nama}>{g.nama}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Baris 3: Jenis Hafalan */}
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-1.5">Jenis Hafalan</label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {['Hafalan surah baru', 'Murojaah', 'Doa harian', 'Hadis pilihan', 'Bacaan salat'].map((jenis) => (
                <button
                  type="button"
                  key={jenis}
                  onClick={() => setFormData({ ...formData, jenis })}
                  className={`py-2.5 px-3 rounded-xl border text-xs sm:text-sm font-bold transition text-center ${
                    formData.jenis === jenis
                      ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                      : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                  }`}
                >
                  {jenis}
                </button>
              ))}
            </div>
          </div>

          {/* Baris 4: Juz, Surah, Ayat Mulai, Ayat Sampai */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1.5">Juz</label>
              <select
                value={formData.juz}
                onChange={(e) => setFormData({ ...formData, juz: Number(e.target.value) })}
                className="w-full px-3 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-emerald-500 outline-none text-base bg-white"
              >
                {Array.from({ length: 30 }, (_, i) => 30 - i).map(j => (
                  <option key={j} value={j}>Juz {j}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1.5">Nama Surah / Materi</label>
              {formData.jenis === 'Hafalan surah baru' || formData.jenis === 'Murojaah' ? (
                <select
                  value={formData.surah}
                  onChange={(e) => handleSelectSurah(e.target.value)}
                  className="w-full px-3 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-emerald-500 outline-none text-base bg-white"
                >
                  {DAFTAR_SURAH.map(s => (
                    <option key={s.no} value={s.nama}>{s.no}. {s.nama}</option>
                  ))}
                </select>
              ) : (
                <input
                  type="text"
                  required
                  placeholder="Contoh: Doa Sebelum Makan"
                  value={formData.surah}
                  onChange={(e) => setFormData({ ...formData, surah: e.target.value })}
                  className="w-full px-3 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-emerald-500 outline-none text-base"
                />
              )}
            </div>

            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1.5">Ayat Mulai</label>
              <input
                type="number"
                min="1"
                required
                value={formData.ayatMulai}
                onChange={(e) => setFormData({ ...formData, ayatMulai: e.target.value })}
                className="w-full px-3 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-emerald-500 outline-none text-base"
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1.5">Ayat Sampai</label>
              <input
                type="number"
                min="1"
                required
                value={formData.ayatSelesai}
                onChange={(e) => setFormData({ ...formData, ayatSelesai: e.target.value })}
                className="w-full px-3 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-emerald-500 outline-none text-base"
              />
            </div>
          </div>

          {/* Baris 5: Penilaian Hafalan (Tombol Besar Mudah Diklik di HP) */}
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">Hasil Penilaian Hafalan</label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {nilaiOptions.map((opt) => {
                const selected = formData.nilai === opt.val;
                return (
                  <button
                    type="button"
                    key={opt.val}
                    onClick={() => setFormData({ ...formData, nilai: opt.val })}
                    className={`p-3.5 rounded-xl border-2 text-left transition flex items-center justify-between ${
                      selected
                        ? `${opt.color} ring-2 ring-offset-1 ring-emerald-500 shadow-sm`
                        : 'border-gray-200 bg-white hover:bg-gray-50 text-gray-700'
                    }`}
                  >
                    <div>
                      <p className="font-extrabold text-sm">{opt.label}</p>
                      <p className="text-xs opacity-80">{opt.desc}</p>
                    </div>
                    <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                      selected ? 'border-emerald-600 bg-emerald-600 text-white' : 'border-gray-300'
                    }`}>
                      {selected && <div className="w-2 h-2 bg-white rounded-full" />}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Baris 6: Keterangan / Catatan Guru */}
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-1.5">Keterangan / Catatan Guru</label>
            <textarea
              rows="2"
              placeholder="Contoh: Tajwid sudah baik, perhatikan panjang pendek bacaan..."
              value={formData.catatan}
              onChange={(e) => setFormData({ ...formData, catatan: e.target.value })}
              className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-emerald-500 outline-none text-base"
            />
          </div>

          {/* Tombol Simpan Besar */}
          <button
            type="submit"
            disabled={saving}
            className="w-full bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white font-extrabold py-4 px-6 rounded-2xl shadow-lg shadow-emerald-600/30 text-base md:text-lg flex items-center justify-center gap-2 transition"
          >
            <Save className="w-6 h-6" />
            {saving ? 'MENYIMPAN DATA...' : 'SIMPAN SETORAN'}
          </button>
        </form>
      </div>
    </div>
  );
}

// ============================================================================
// KOMPONEN 3: RIWAYAT SETORAN (PENCARIAN, EDIT, HAPUS)
// ============================================================================
function RiwayatSetoranView({ currentUser, setoranList, kelasList, onToast, onConfirm, catatLog }) {
  const [searchNama, setSearchNama] = useState('');
  const [filterKelas, setFilterKelas] = useState('');
  const [searchSurah, setSearchSurah] = useState('');
  const [filterTanggal, setFilterTanggal] = useState('');
  const [editingItem, setEditingItem] = useState(null);

  const filteredData = useMemo(() => {
    return setoranList.filter(item => {
      const matchNama = item.namaSiswa?.toLowerCase().includes(searchNama.toLowerCase());
      const matchKelas = filterKelas ? item.kelas === filterKelas : true;
      const matchSurah = item.surah?.toLowerCase().includes(searchSurah.toLowerCase());
      const matchTanggal = filterTanggal ? item.tanggal === filterTanggal : true;
      return matchNama && matchKelas && matchSurah && matchTanggal;
    });
  }, [setoranList, searchNama, filterKelas, searchSurah, filterTanggal]);

  const handleDelete = (item) => {
    onConfirm({
      title: 'Hapus Catatan Setoran?',
      message: `Yakin ingin menghapus data setoran ${item.namaSiswa} (${item.surah} ayat ${item.ayatMulai}-${item.ayatSelesai})?`,
      onConfirm: async () => {
        try {
          await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'setoran_hafalan', item.id));
          await catatLog('Hapus Setoran', `Menghapus setoran ${item.namaSiswa} - ${item.surah}`);
          onToast('Data setoran berhasil dihapus.');
        } catch (err) {
          onToast('Gagal menghapus data.', 'error');
        }
      }
    });
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    try {
      const mulai = Number(editingItem.ayatMulai) || 1;
      const selesai = Number(editingItem.ayatSelesai) || mulai;
      await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'setoran_hafalan', editingItem.id), {
        tanggal: editingItem.tanggal,
        jenis: editingItem.jenis,
        surah: editingItem.surah,
        ayatMulai: mulai,
        ayatSelesai: selesai,
        jumlahAyat: (selesai - mulai) + 1,
        nilai: editingItem.nilai,
        catatan: editingItem.catatan
      });
      await catatLog('Edit Setoran', `Mengubah setoran ${editingItem.namaSiswa} - ${editingItem.surah}`);
      onToast('Perubahan setoran berhasil disimpan!');
      setEditingItem(null);
    } catch (err) {
      onToast('Gagal menyimpan perubahan.', 'error');
    }
  };

  const canEdit = currentUser.role === 'Admin' || currentUser.role === 'Guru';

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl md:text-2xl font-extrabold text-gray-900">Riwayat Setoran Hafalan</h1>
          <p className="text-sm text-gray-500">Total ditemukan: <span className="font-bold text-emerald-700">{filteredData.length}</span> catatan setoran</p>
        </div>
        {(searchNama || filterKelas || searchSurah || filterTanggal) && (
          <button
            onClick={() => { setSearchNama(''); setFilterKelas(''); setSearchSurah(''); setFilterTanggal(''); }}
            className="text-xs font-bold text-red-600 bg-red-50 px-3 py-2 rounded-lg hover:bg-red-100 self-start"
          >
            Reset Pencarian
          </button>
        )}
      </div>

      {/* Filter Pencarian */}
      <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="relative">
          <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-3.5" />
          <input
            type="text"
            placeholder="Cari nama siswa..."
            value={searchNama}
            onChange={(e) => setSearchNama(e.target.value)}
            className="w-full pl-10 pr-3 py-2.5 rounded-xl border border-gray-200 text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
          />
        </div>

        <select
          value={filterKelas}
          onChange={(e) => setFilterKelas(e.target.value)}
          className="w-full px-3 py-2.5 rounded-xl border border-gray-200 text-sm focus:ring-2 focus:ring-emerald-500 outline-none bg-white"
        >
          <option value="">Semua Kelas</option>
          {kelasList.map(k => (
            <option key={k.id} value={k.namaKelas}>{k.namaKelas}</option>
          ))}
        </select>

        <input
          type="text"
          placeholder="Cari nama surah..."
          value={searchSurah}
          onChange={(e) => setSearchSurah(e.target.value)}
          className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
        />

        <input
          type="date"
          value={filterTanggal}
          onChange={(e) => setFilterTanggal(e.target.value)}
          className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
        />
      </div>

      {/* Tabel Riwayat Setoran */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-emerald-700 text-white text-xs uppercase tracking-wider">
                <th className="p-3.5">No</th>
                <th className="p-3.5">Tanggal</th>
                <th className="p-3.5">Nama Siswa</th>
                <th className="p-3.5">Kelas</th>
                <th className="p-3.5">Surah</th>
                <th className="p-3.5">Ayat</th>
                <th className="p-3.5">Jenis Setoran</th>
                <th className="p-3.5">Nilai</th>
                <th className="p-3.5">Nama Guru</th>
                <th className="p-3.5">Keterangan</th>
                {canEdit && <th className="p-3.5 text-center">Aksi</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-sm">
              {filteredData.length === 0 ? (
                <tr>
                  <td colSpan={canEdit ? 11 : 10} className="p-8 text-center text-gray-400">
                    Tidak ada data setoran yang sesuai pencarian.
                  </td>
                </tr>
              ) : (
                filteredData.map((item, idx) => (
                  <tr key={item.id} className="hover:bg-emerald-50/40 transition">
                    <td className="p-3.5 font-medium text-gray-500">{idx + 1}</td>
                    <td className="p-3.5 whitespace-nowrap font-medium">{item.tanggal}</td>
                    <td className="p-3.5 font-bold text-gray-900">{item.namaSiswa}</td>
                    <td className="p-3.5 whitespace-nowrap">
                      <span className="px-2 py-0.5 bg-gray-100 rounded text-xs font-semibold text-gray-700">{item.kelas}</span>
                    </td>
                    <td className="p-3.5 font-semibold text-emerald-800">{item.surah}</td>
                    <td className="p-3.5 whitespace-nowrap">{item.ayatMulai} - {item.ayatSelesai}</td>
                    <td className="p-3.5 text-xs">{item.jenis}</td>
                    <td className="p-3.5"><NilaiBadge nilai={item.nilai} /></td>
                    <td className="p-3.5 text-xs text-gray-600">{item.guru}</td>
                    <td className="p-3.5 text-xs text-gray-600 max-w-xs truncate" title={item.catatan}>{item.catatan}</td>
                    {canEdit && (
                      <td className="p-3.5 whitespace-nowrap text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            onClick={() => setEditingItem({ ...item })}
                            className="p-2 bg-amber-50 text-amber-700 hover:bg-amber-100 rounded-lg"
                            title="Edit Setoran"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(item)}
                            className="p-2 bg-red-50 text-red-700 hover:bg-red-100 rounded-lg"
                            title="Hapus Setoran"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Edit Setoran */}
      {editingItem && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-4">
            <h3 className="text-lg font-extrabold text-gray-900">Edit Setoran: {editingItem.namaSiswa}</h3>
            <form onSubmit={handleSaveEdit} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-gray-600">Tanggal</label>
                  <input type="date" value={editingItem.tanggal} onChange={e => setEditingItem({ ...editingItem, tanggal: e.target.value })} className="w-full p-2.5 border rounded-xl text-sm" />
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-600">Jenis</label>
                  <select value={editingItem.jenis} onChange={e => setEditingItem({ ...editingItem, jenis: e.target.value })} className="w-full p-2.5 border rounded-xl text-sm">
                    {['Hafalan surah baru', 'Murojaah', 'Doa harian', 'Hadis pilihan', 'Bacaan salat'].map(j => (
                      <option key={j} value={j}>{j}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="text-xs font-bold text-gray-600">Surah</label>
                  <input type="text" value={editingItem.surah} onChange={e => setEditingItem({ ...editingItem, surah: e.target.value })} className="w-full p-2.5 border rounded-xl text-sm" />
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-600">Ayat Mulai</label>
                  <input type="number" value={editingItem.ayatMulai} onChange={e => setEditingItem({ ...editingItem, ayatMulai: e.target.value })} className="w-full p-2.5 border rounded-xl text-sm" />
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-600">Ayat Sampai</label>
                  <input type="number" value={editingItem.ayatSelesai} onChange={e => setEditingItem({ ...editingItem, ayatSelesai: e.target.value })} className="w-full p-2.5 border rounded-xl text-sm" />
                </div>
              </div>
              <div>
                <label className="text-xs font-bold text-gray-600">Nilai Hafalan</label>
                <select value={editingItem.nilai} onChange={e => setEditingItem({ ...editingItem, nilai: e.target.value })} className="w-full p-2.5 border rounded-xl text-sm font-bold">
                  <option value="MUMTAZ">MUMTAZ (Sangat Baik)</option>
                  <option value="JAYYID JIDDAN">JAYYID JIDDAN (Baik Sekali)</option>
                  <option value="JAYYID">JAYYID (Baik)</option>
                  <option value="MENGULANG">MENGULANG (Perlu Perbaikan)</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-bold text-gray-600">Catatan Guru</label>
                <textarea rows="2" value={editingItem.catatan} onChange={e => setEditingItem({ ...editingItem, catatan: e.target.value })} className="w-full p-2.5 border rounded-xl text-sm" />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setEditingItem(null)} className="px-4 py-2.5 rounded-xl border text-sm font-semibold">Batal</button>
                <button type="submit" className="px-4 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-bold">Simpan Perubahan</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// KOMPONEN 4: REKAP PERKEMBANGAN HAFALAN (PER SISWA & INDIKATOR WARNA)
// ============================================================================
function RekapHafalanView({ siswaList, setoranList, targetList, kelasList, selectedSiswa, setSelectedSiswa, schoolSettings }) {
  const [filterKelas, setFilterKelas] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  // Hitung metrik hafalan setiap siswa
  const rekapSiswa = useMemo(() => {
    return siswaList.map(sw => {
      const riwayat = setoranList.filter(s => s.siswaId === sw.id);
      const hafalanLulus = riwayat.filter(s => s.nilai !== 'MENGULANG');
      const riwayatMurojaah = riwayat.filter(s => s.jenis === 'Murojaah');
      const totalAyat = hafalanLulus.reduce((sum, s) => sum + (Number(s.jumlahAyat) || 0), 0);
      const surahDisetor = [...new Set(hafalanLulus.map(s => s.surah))];

      const targetObj = targetList.find(t => t.kelas === sw.kelas);
      const targetAyat = targetObj ? Number(targetObj.targetAyat) : 100;
      const persentase = Math.min(100, Math.round((totalAyat / targetAyat) * 100));

      // Indikator warna sesuai status hafalan terakhir & capaian
      const lastSetoran = riwayat[0];
      let statusIndikator = 'hijau'; // Hijau: Hafalan lancar
      let labelStatus = 'Hafalan Lancar';
      if (lastSetoran?.nilai === 'MENGULANG' || persentase < 30) {
        statusIndikator = 'merah';
        labelStatus = 'Perlu Mengulang / Bimbingan';
      } else if (lastSetoran?.nilai === 'JAYYID' || persentase < 70) {
        statusIndikator = 'kuning';
        labelStatus = 'Perlu Penguatan';
      }

      return {
        ...sw,
        riwayat,
        riwayatMurojaah,
        totalAyat,
        surahDisetor,
        targetAyat,
        persentase,
        statusIndikator,
        labelStatus
      };
    });
  }, [siswaList, setoranList, targetList]);

  // Jika sedang melihat detail halaman perkembangan satu siswa
  if (selectedSiswa) {
    const detail = rekapSiswa.find(r => r.id === selectedSiswa.id) || rekapSiswa[0];
    if (!detail) return null;

    return (
      <div className="space-y-6 print-area">
        <div className="no-print flex flex-wrap items-center justify-between gap-3">
          <button
            onClick={() => setSelectedSiswa(null)}
            className="px-4 py-2.5 bg-white border border-gray-300 rounded-xl text-sm font-bold text-gray-700 hover:bg-gray-50"
          >
            &larr; Kembali ke Daftar Siswa
          </button>
          <button
            onClick={() => window.print()}
            className="px-4 py-2.5 bg-emerald-600 text-white rounded-xl text-sm font-bold hover:bg-emerald-700 flex items-center gap-2 shadow"
          >
            <Printer className="w-4 h-4" /> Cetak Kartu Perkembangan Siswa
          </button>
        </div>

        {/* Kop Madrasah saat dicetak */}
        <div className="hidden print-only border-b-2 border-black pb-3 mb-4 text-center">
          <h2 className="text-lg font-bold uppercase">{schoolSettings.namaMadrasah}</h2>
          <p className="text-xs">{schoolSettings.alamat}</p>
          <h3 className="text-base font-bold mt-2 underline">KARTU PERKEMBANGAN HAFALAN AL-QUR'AN SISWA</h3>
        </div>

        {/* Identitas & Ringkasan Pencapaian Siswa */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-gray-100 pb-5">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-600">Profil Perkembangan Tahfidz</span>
              <h2 className="text-2xl font-extrabold text-gray-900 mt-0.5">{detail.nama}</h2>
              <p className="text-sm text-gray-600 mt-1">
                NISN: <span className="font-semibold">{detail.nisn}</span> &bull; Kelas: <span className="font-bold text-emerald-700">{detail.kelas}</span> &bull; Wali: {detail.waliMurid}
              </p>
            </div>
            <div>
              <span className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-extrabold ${
                detail.statusIndikator === 'hijau' ? 'bg-emerald-100 text-emerald-800 border border-emerald-300' :
                detail.statusIndikator === 'kuning' ? 'bg-amber-100 text-amber-800 border border-amber-300' :
                'bg-red-100 text-red-800 border border-red-300'
              }`}>
                <span className={`w-3 h-3 rounded-full ${
                  detail.statusIndikator === 'hijau' ? 'bg-emerald-600' :
                  detail.statusIndikator === 'kuning' ? 'bg-amber-500' : 'bg-red-600'
                }`} />
                {detail.labelStatus}
              </span>
            </div>
          </div>

          {/* Progress Bar Target */}
          <div className="mt-5">
            <div className="flex justify-between text-sm font-bold mb-1.5">
              <span>Persentase Pencapaian Target ({detail.kelas})</span>
              <span className="text-emerald-700">{detail.totalAyat} / {detail.targetAyat} Ayat ({detail.persentase}%)</span>
            </div>
            <div className="w-full h-4 bg-gray-100 rounded-full overflow-hidden">
              <div 
                className={`h-full transition-all duration-500 ${
                  detail.statusIndikator === 'hijau' ? 'bg-emerald-600' :
                  detail.statusIndikator === 'kuning' ? 'bg-amber-500' : 'bg-red-500'
                }`}
                style={{ width: `${detail.persentase}%` }}
              />
            </div>
          </div>

          {/* Grid Ringkasan */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
            <div className="p-4 rounded-xl bg-emerald-50/70 border border-emerald-100">
              <p className="text-xs font-bold text-emerald-700 uppercase">Total Ayat Dihafal</p>
              <p className="text-2xl font-extrabold text-emerald-950 mt-1">{detail.totalAyat} Ayat</p>
            </div>
            <div className="p-4 rounded-xl bg-teal-50/70 border border-teal-100">
              <p className="text-xs font-bold text-teal-700 uppercase">Surah Sudah Disetor</p>
              <p className="text-2xl font-extrabold text-teal-950 mt-1">{detail.surahDisetor.length} Surah</p>
            </div>
            <div className="p-4 rounded-xl bg-amber-50/70 border border-amber-100">
              <p className="text-xs font-bold text-amber-700 uppercase">Frekuensi Murojaah</p>
              <p className="text-2xl font-extrabold text-amber-950 mt-1">{detail.riwayatMurojaah.length} Kali</p>
            </div>
          </div>

          {/* Daftar Surah yang Sudah Disetorkan */}
          <div className="mt-6">
            <h3 className="font-bold text-gray-800 text-sm mb-2">Daftar Surah / Materi yang Sudah Disetorkan:</h3>
            {detail.surahDisetor.length === 0 ? (
              <p className="text-xs text-gray-400">Belum ada surah yang disetorkan.</p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {detail.surahDisetor.map((sr, i) => (
                  <span key={i} className="px-3 py-1 bg-emerald-100 text-emerald-900 rounded-full text-xs font-bold">
                    {sr}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Tabel Riwayat Setoran & Catatan Perkembangan Siswa */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="p-4 border-b border-gray-100 font-bold text-gray-800">
            Riwayat Setoran, Nilai & Catatan Guru
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-gray-50 text-gray-600 text-xs uppercase">
                  <th className="p-3.5">Tanggal</th>
                  <th className="p-3.5">Jenis</th>
                  <th className="p-3.5">Surah</th>
                  <th className="p-3.5">Ayat</th>
                  <th className="p-3.5">Nilai</th>
                  <th className="p-3.5">Catatan Perkembangan Guru</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {detail.riwayat.length === 0 ? (
                  <tr><td colSpan="6" className="p-6 text-center text-gray-400">Belum ada riwayat setoran.</td></tr>
                ) : (
                  detail.riwayat.map(r => (
                    <tr key={r.id}>
                      <td className="p-3.5 whitespace-nowrap">{r.tanggal}</td>
                      <td className="p-3.5 text-xs">{r.jenis}</td>
                      <td className="p-3.5 font-bold text-emerald-800">{r.surah}</td>
                      <td className="p-3.5">{r.ayatMulai}-{r.ayatSelesai}</td>
                      <td className="p-3.5"><NilaiBadge nilai={r.nilai} /></td>
                      <td className="p-3.5 text-gray-600">{r.catatan}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  // Tampilan Daftar Rekap Semua Siswa
  const filteredRekap = rekapSiswa.filter(r => {
    const mKelas = filterKelas ? r.kelas === filterKelas : true;
    const mNama = r.nama.toLowerCase().includes(searchQuery.toLowerCase());
    return mKelas && mNama;
  });

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl md:text-2xl font-extrabold text-gray-900">Rekap Perkembangan Hafalan Siswa</h1>
        <p className="text-sm text-gray-500">Klik tombol <span className="font-bold text-emerald-700">"Lihat Detail"</span> untuk membuka halaman perkembangan masing-masing siswa.</p>
      </div>

      {/* Legenda Indikator Warna */}
      <div className="bg-white p-4 rounded-2xl border border-gray-100 flex flex-wrap items-center gap-4 text-xs font-bold">
        <span className="text-gray-500 uppercase">Indikator Status:</span>
        <span className="flex items-center gap-1.5 text-emerald-800 bg-emerald-50 px-3 py-1.5 rounded-lg border border-emerald-200">
          <span className="w-3 h-3 rounded-full bg-emerald-600" /> Hijau: Hafalan Lancar
        </span>
        <span className="flex items-center gap-1.5 text-amber-800 bg-amber-50 px-3 py-1.5 rounded-lg border border-amber-200">
          <span className="w-3 h-3 rounded-full bg-amber-500" /> Kuning: Perlu Penguatan
        </span>
        <span className="flex items-center gap-1.5 text-red-800 bg-red-50 px-3 py-1.5 rounded-lg border border-red-200">
          <span className="w-3 h-3 rounded-full bg-red-600" /> Merah: Perlu Mengulang
        </span>
      </div>

      {/* Filter */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <input
          type="text"
          placeholder="Cari nama siswa..."
          value={searchQuery}
          onChange={e => setSearchQuery(e.target.value)}
          className="px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-emerald-500"
        />
        <select
          value={filterKelas}
          onChange={e => setFilterKelas(e.target.value)}
          className="px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-emerald-500"
        >
          <option value="">Semua Kelas</option>
          {kelasList.map(k => <option key={k.id} value={k.namaKelas}>{k.namaKelas}</option>)}
        </select>
      </div>

      {/* Grid Kartu Siswa */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredRekap.map(sw => (
          <div key={sw.id} className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 flex flex-col justify-between hover:shadow-md transition">
            <div>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-md">{sw.kelas}</span>
                  <h3 className="font-extrabold text-gray-900 text-base mt-1.5">{sw.nama}</h3>
                </div>
                <span className={`w-4 h-4 rounded-full shrink-0 mt-1 ${
                  sw.statusIndikator === 'hijau' ? 'bg-emerald-500' :
                  sw.statusIndikator === 'kuning' ? 'bg-amber-400' : 'bg-red-500'
                }`} title={sw.labelStatus} />
              </div>

              <div className="mt-4 space-y-2 text-xs text-gray-600">
                <div className="flex justify-between">
                  <span>Total Hafalan:</span>
                  <span className="font-bold text-gray-900">{sw.totalAyat} Ayat ({sw.surahDisetor.length} Surah)</span>
                </div>
                <div className="flex justify-between">
                  <span>Capaian Target:</span>
                  <span className="font-bold text-emerald-700">{sw.persentase}%</span>
                </div>
                <div className="w-full h-2.5 bg-gray-100 rounded-full overflow-hidden">
                  <div 
                    className={`h-full ${
                      sw.statusIndikator === 'hijau' ? 'bg-emerald-600' :
                      sw.statusIndikator === 'kuning' ? 'bg-amber-500' : 'bg-red-500'
                    }`}
                    style={{ width: `${sw.persentase}%` }}
                  />
                </div>
              </div>
            </div>

            <button
              onClick={() => setSelectedSiswa(sw)}
              className="mt-5 w-full py-2.5 px-4 bg-emerald-50 hover:bg-emerald-600 text-emerald-800 hover:text-white font-bold rounded-xl text-xs transition flex items-center justify-center gap-1.5"
            >
              <Eye className="w-4 h-4" /> Lihat Detail Perkembangan
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

// ============================================================================
// KOMPONEN 5: DATA SISWA (CRUD LENGKAP)
// ============================================================================
function DataSiswaView({ currentUser, siswaList, kelasList, onToast, onConfirm, catatLog, onViewRekap }) {
  const [search, setSearch] = useState('');
  const [filterKelas, setFilterKelas] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ id: null, nisn: '', nama: '', jk: 'L', kelas: 'Kelas 1', waliMurid: '', noHpWali: '' });

  const isAdmin = currentUser.role === 'Admin';

  const openAdd = () => {
    setForm({ id: null, nisn: '', nama: '', jk: 'L', kelas: kelasList[0]?.namaKelas || 'Kelas 1', waliMurid: '', noHpWali: '' });
    setModalOpen(true);
  };

  const openEdit = (sw) => {
    setForm({ ...sw });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        nisn: form.nisn.trim(),
        nama: form.nama.trim(),
        jk: form.jk,
        kelas: form.kelas,
        waliMurid: form.waliMurid.trim(),
        noHpWali: form.noHpWali.trim()
      };
      if (form.id) {
        await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'siswa', form.id), payload);
        await catatLog('Edit Siswa', `Memperbarui data siswa: ${payload.nama}`);
        onToast('Data siswa berhasil diperbarui!');
      } else {
        await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'siswa'), payload);
        await catatLog('Tambah Siswa', `Menambahkan siswa baru: ${payload.nama} (${payload.kelas})`);
        onToast('Siswa baru berhasil ditambahkan!');
      }
      setModalOpen(false);
    } catch (err) {
      onToast('Gagal menyimpan data siswa.', 'error');
    }
  };

  const handleDelete = (sw) => {
    onConfirm({
      title: 'Hapus Data Siswa?',
      message: `Apakah Anda yakin ingin menghapus data siswa "${sw.nama}"?`,
      onConfirm: async () => {
        try {
          await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'siswa', sw.id));
          await catatLog('Hapus Siswa', `Menghapus siswa: ${sw.nama}`);
          onToast('Data siswa dihapus.');
        } catch (err) {
          onToast('Gagal menghapus siswa.', 'error');
        }
      }
    });
  };

  const filtered = siswaList.filter(s => {
    const mSearch = s.nama.toLowerCase().includes(search.toLowerCase()) || s.nisn.includes(search);
    const mKelas = filterKelas ? s.kelas === filterKelas : true;
    return mSearch && mKelas;
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl md:text-2xl font-extrabold text-gray-900">Data Siswa</h1>
          <p className="text-sm text-gray-500">Daftar peserta didik MI Plus Muhammadiyah Utan ({filtered.length} siswa)</p>
        </div>
        {isAdmin && (
          <button onClick={openAdd} className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-4 py-3 rounded-xl shadow flex items-center gap-2 text-sm self-start">
            <PlusCircle className="w-5 h-5" /> Tambah Siswa
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <input
          type="text"
          placeholder="Cari nama atau NISN siswa..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-emerald-500"
        />
        <select
          value={filterKelas}
          onChange={e => setFilterKelas(e.target.value)}
          className="px-4 py-2.5 bg-white border border-gray-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-emerald-500"
        >
          <option value="">Semua Kelas</option>
          {kelasList.map(k => <option key={k.id} value={k.namaKelas}>{k.namaKelas}</option>)}
        </select>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-emerald-700 text-white text-xs uppercase">
                <th className="p-3.5">No</th>
                <th className="p-3.5">NISN</th>
                <th className="p-3.5">Nama Lengkap</th>
                <th className="p-3.5">L/P</th>
                <th className="p-3.5">Kelas</th>
                <th className="p-3.5">Nama Wali</th>
                <th className="p-3.5 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.map((sw, idx) => (
                <tr key={sw.id} className="hover:bg-emerald-50/40">
                  <td className="p-3.5 text-gray-500">{idx + 1}</td>
                  <td className="p-3.5 font-mono text-xs">{sw.nisn}</td>
                  <td className="p-3.5 font-bold text-gray-900">{sw.nama}</td>
                  <td className="p-3.5">{sw.jk}</td>
                  <td className="p-3.5"><span className="px-2.5 py-0.5 bg-emerald-50 text-emerald-800 rounded-md text-xs font-bold">{sw.kelas}</span></td>
                  <td className="p-3.5 text-gray-600">{sw.waliMurid}</td>
                  <td className="p-3.5 text-center whitespace-nowrap">
                    <div className="flex items-center justify-center gap-1.5">
                      <button
                        onClick={() => onViewRekap(sw)}
                        className="px-2.5 py-1.5 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 rounded-lg text-xs font-bold"
                        title="Lihat Perkembangan"
                      >
                        Rekap
                      </button>
                      {isAdmin && (
                        <>
                          <button onClick={() => openEdit(sw)} className="p-1.5 bg-amber-50 text-amber-700 hover:bg-amber-100 rounded-lg"><Edit className="w-4 h-4" /></button>
                          <button onClick={() => handleDelete(sw)} className="p-1.5 bg-red-50 text-red-700 hover:bg-red-100 rounded-lg"><Trash2 className="w-4 h-4" /></button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Tambah / Edit Siswa */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl">
            <h3 className="text-lg font-extrabold mb-4">{form.id ? 'Edit Data Siswa' : 'Tambah Siswa Baru'}</h3>
            <form onSubmit={handleSave} className="space-y-3">
              <div>
                <label className="text-xs font-bold text-gray-600">NISN</label>
                <input type="text" required value={form.nisn} onChange={e => setForm({ ...form, nisn: e.target.value })} className="w-full p-2.5 border rounded-xl text-sm" />
              </div>
              <div>
                <label className="text-xs font-bold text-gray-600">Nama Lengkap Siswa</label>
                <input type="text" required value={form.nama} onChange={e => setForm({ ...form, nama: e.target.value })} className="w-full p-2.5 border rounded-xl text-sm" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-gray-600">Jenis Kelamin</label>
                  <select value={form.jk} onChange={e => setForm({ ...form, jk: e.target.value })} className="w-full p-2.5 border rounded-xl text-sm">
                    <option value="L">Laki-laki (L)</option>
                    <option value="P">Perempuan (P)</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-600">Kelas</label>
                  <select value={form.kelas} onChange={e => setForm({ ...form, kelas: e.target.value })} className="w-full p-2.5 border rounded-xl text-sm">
                    {kelasList.map(k => <option key={k.id} value={k.namaKelas}>{k.namaKelas}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <label className="text-xs font-bold text-gray-600">Nama Orang Tua / Wali</label>
                <input type="text" required value={form.waliMurid} onChange={e => setForm({ ...form, waliMurid: e.target.value })} className="w-full p-2.5 border rounded-xl text-sm" />
              </div>
              <div>
                <label className="text-xs font-bold text-gray-600">No. HP Wali</label>
                <input type="text" value={form.noHpWali} onChange={e => setForm({ ...form, noHpWali: e.target.value })} className="w-full p-2.5 border rounded-xl text-sm" />
              </div>
              <div className="flex justify-end gap-2 pt-3">
                <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2.5 border rounded-xl text-sm font-semibold">Batal</button>
                <button type="submit" className="px-4 py-2.5 bg-emerald-600 text-white rounded-xl text-sm font-bold">Simpan Siswa</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// KOMPONEN 6: DATA GURU (TERINTEGRASI DENGAN AKUN LOGIN GURU)
// ============================================================================
function DataGuruView({ currentUser, guruList, kelasList, onToast, onConfirm, catatLog }) {
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ id: null, nip: '', nama: '', jk: 'L', noHp: '', kelasAmpu: 'Kelas 1', username: '', password: '123' });

  const isAdmin = currentUser.role === 'Admin';

  const openAdd = () => {
    setForm({ id: null, nip: '', nama: '', jk: 'L', noHp: '', kelasAmpu: 'Kelas 1', username: '', password: '123' });
    setModalOpen(true);
  };

  const openEdit = (g) => {
    setForm({ ...g, password: '123' });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        nip: form.nip.trim(),
        nama: form.nama.trim(),
        jk: form.jk,
        noHp: form.noHp.trim(),
        kelasAmpu: form.kelasAmpu,
        username: form.username.trim().toLowerCase()
      };

      if (form.id) {
        await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'guru', form.id), payload);
        // Sinkronkan juga ke tabel users agar guru bisa login
        await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'users', `u_${form.id}`), {
          username: payload.username,
          password: form.password || '123',
          nama: payload.nama,
          role: 'Guru',
          kelasAmpu: payload.kelasAmpu
        }, { merge: true });
        await catatLog('Edit Guru', `Memperbarui data guru: ${payload.nama}`);
        onToast('Data guru berhasil diperbarui!');
      } else {
        const docRef = await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'guru'), payload);
        await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'users', `u_${docRef.id}`), {
          username: payload.username,
          password: form.password || '123',
          nama: payload.nama,
          role: 'Guru',
          kelasAmpu: payload.kelasAmpu
        });
        await catatLog('Tambah Guru', `Menambahkan guru baru: ${payload.nama} (Username: ${payload.username})`);
        onToast('Guru baru & akun login berhasil ditambahkan!');
      }
      setModalOpen(false);
    } catch (err) {
      onToast('Gagal menyimpan data guru.', 'error');
    }
  };

  const handleDelete = (g) => {
    onConfirm({
      title: 'Hapus Data Guru?',
      message: `Yakin ingin menghapus data "${g.nama}"?`,
      onConfirm: async () => {
        try {
          await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'guru', g.id));
          await catatLog('Hapus Guru', `Menghapus guru: ${g.nama}`);
          onToast('Data guru dihapus.');
        } catch (err) {
          onToast('Gagal menghapus guru.', 'error');
        }
      }
    });
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl md:text-2xl font-extrabold text-gray-900">Data Guru Tahfidz</h1>
          <p className="text-sm text-gray-500">Daftar ustadz/ustadzah pengampu hafalan Al-Qur'an</p>
        </div>
        {isAdmin && (
          <button onClick={openAdd} className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-4 py-3 rounded-xl shadow flex items-center gap-2 text-sm self-start">
            <PlusCircle className="w-5 h-5" /> Tambah Guru
          </button>
        )}
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-emerald-700 text-white text-xs uppercase">
                <th className="p-3.5">No</th>
                <th className="p-3.5">NIP / NBM</th>
                <th className="p-3.5">Nama Guru</th>
                <th className="p-3.5">Kelas Ampu</th>
                <th className="p-3.5">No. HP</th>
                <th className="p-3.5">Username Login</th>
                {isAdmin && <th className="p-3.5 text-center">Aksi</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {guruList.map((g, idx) => (
                <tr key={g.id} className="hover:bg-emerald-50/40">
                  <td className="p-3.5 text-gray-500">{idx + 1}</td>
                  <td className="p-3.5 font-mono text-xs">{g.nip}</td>
                  <td className="p-3.5 font-bold text-gray-900">{g.nama}</td>
                  <td className="p-3.5"><span className="px-2.5 py-0.5 bg-teal-50 text-teal-800 rounded-md text-xs font-bold">{g.kelasAmpu}</span></td>
                  <td className="p-3.5 text-gray-600">{g.noHp}</td>
                  <td className="p-3.5 font-mono text-xs font-bold text-emerald-700">{g.username}</td>
                  {isAdmin && (
                    <td className="p-3.5 text-center whitespace-nowrap">
                      <div className="flex items-center justify-center gap-1.5">
                        <button onClick={() => openEdit(g)} className="p-1.5 bg-amber-50 text-amber-700 hover:bg-amber-100 rounded-lg"><Edit className="w-4 h-4" /></button>
                        <button onClick={() => handleDelete(g)} className="p-1.5 bg-red-50 text-red-700 hover:bg-red-100 rounded-lg"><Trash2 className="w-4 h-4" /></button>
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Tambah / Edit Guru */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl">
            <h3 className="text-lg font-extrabold mb-4">{form.id ? 'Edit Data Guru' : 'Tambah Guru Baru'}</h3>
            <form onSubmit={handleSave} className="space-y-3">
              <div>
                <label className="text-xs font-bold text-gray-600">NIP / NBM</label>
                <input type="text" required value={form.nip} onChange={e => setForm({ ...form, nip: e.target.value })} className="w-full p-2.5 border rounded-xl text-sm" />
              </div>
              <div>
                <label className="text-xs font-bold text-gray-600">Nama Lengkap & Gelar</label>
                <input type="text" required value={form.nama} onChange={e => setForm({ ...form, nama: e.target.value })} className="w-full p-2.5 border rounded-xl text-sm" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-gray-600">Kelas Ampu</label>
                  <select value={form.kelasAmpu} onChange={e => setForm({ ...form, kelasAmpu: e.target.value })} className="w-full p-2.5 border rounded-xl text-sm">
                    <option value="Semua">Semua Kelas</option>
                    {kelasList.map(k => <option key={k.id} value={k.namaKelas}>{k.namaKelas}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-600">No. HP</label>
                  <input type="text" value={form.noHp} onChange={e => setForm({ ...form, noHp: e.target.value })} className="w-full p-2.5 border rounded-xl text-sm" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3 pt-2 border-t">
                <div>
                  <label className="text-xs font-bold text-gray-600">Username Login</label>
                  <input type="text" required value={form.username} onChange={e => setForm({ ...form, username: e.target.value })} className="w-full p-2.5 border rounded-xl text-sm" />
                </div>
                <div>
                  <label className="text-xs font-bold text-gray-600">Password Login</label>
                  <input type="text" required value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} className="w-full p-2.5 border rounded-xl text-sm" />
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-3">
                <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2.5 border rounded-xl text-sm font-semibold">Batal</button>
                <button type="submit" className="px-4 py-2.5 bg-emerald-600 text-white rounded-xl text-sm font-bold">Simpan Guru</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// KOMPONEN 7: DATA KELAS
// ============================================================================
function DataKelasView({ currentUser, kelasList, guruList, siswaList, onToast, onConfirm, catatLog }) {
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ id: null, namaKelas: '', waliKelas: '', tahunAjaran: '2025/2026' });

  const isAdmin = currentUser.role === 'Admin';

  const openAdd = () => {
    setForm({ id: null, namaKelas: '', waliKelas: guruList[0]?.nama || '', tahunAjaran: '2025/2026' });
    setModalOpen(true);
  };

  const openEdit = (k) => {
    setForm({ ...k });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        namaKelas: form.namaKelas.trim(),
        waliKelas: form.waliKelas,
        tahunAjaran: form.tahunAjaran
      };
      if (form.id) {
        await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'kelas', form.id), payload);
        await catatLog('Edit Kelas', `Memperbarui kelas ${payload.namaKelas}`);
        onToast('Data kelas berhasil diperbarui!');
      } else {
        await addDoc(collection(db, 'artifacts', appId, 'public', 'data', 'kelas'), payload);
        await catatLog('Tambah Kelas', `Menambahkan kelas baru ${payload.namaKelas}`);
        onToast('Kelas baru berhasil ditambahkan!');
      }
      setModalOpen(false);
    } catch (err) {
      onToast('Gagal menyimpan data kelas.', 'error');
    }
  };

  const handleDelete = (k) => {
    onConfirm({
      title: 'Hapus Kelas?',
      message: `Yakin ingin menghapus ${k.namaKelas}?`,
      onConfirm: async () => {
        try {
          await deleteDoc(doc(db, 'artifacts', appId, 'public', 'data', 'kelas', k.id));
          onToast('Kelas berhasil dihapus.');
        } catch (err) {
          onToast('Gagal menghapus kelas.', 'error');
        }
      }
    });
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl md:text-2xl font-extrabold text-gray-900">Data Kelas (Kelas 1 - 6)</h1>
          <p className="text-sm text-gray-500">Pengaturan rombongan belajar dan wali kelas pengampu</p>
        </div>
        {isAdmin && (
          <button onClick={openAdd} className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-4 py-3 rounded-xl shadow flex items-center gap-2 text-sm self-start">
            <PlusCircle className="w-5 h-5" /> Tambah Kelas
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {kelasList.map(k => {
          const jumlahSiswa = siswaList.filter(s => s.kelas === k.namaKelas).length;
          return (
            <div key={k.id} className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-extrabold text-emerald-800">{k.namaKelas}</h3>
                  <span className="text-xs font-bold bg-emerald-50 text-emerald-700 px-2.5 py-1 rounded-full">
                    {jumlahSiswa} Siswa
                  </span>
                </div>
                <p className="text-xs text-gray-400 mt-1">Tahun Ajaran {k.tahunAjaran}</p>
                <div className="mt-4 pt-3 border-t border-gray-100">
                  <p className="text-xs text-gray-500">Wali / Guru Pengampu:</p>
                  <p className="text-sm font-bold text-gray-800 mt-0.5">{k.waliKelas}</p>
                </div>
              </div>

              {isAdmin && (
                <div className="flex justify-end gap-2 mt-4 pt-3 border-t border-gray-50">
                  <button onClick={() => openEdit(k)} className="px-3 py-1.5 bg-amber-50 text-amber-700 rounded-lg text-xs font-bold flex items-center gap-1">
                    <Edit className="w-3.5 h-3.5" /> Edit
                  </button>
                  <button onClick={() => handleDelete(k)} className="px-3 py-1.5 bg-red-50 text-red-700 rounded-lg text-xs font-bold flex items-center gap-1">
                    <Trash2 className="w-3.5 h-3.5" /> Hapus
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl">
            <h3 className="text-lg font-extrabold mb-4">{form.id ? 'Edit Kelas' : 'Tambah Kelas Baru'}</h3>
            <form onSubmit={handleSave} className="space-y-3">
              <div>
                <label className="text-xs font-bold text-gray-600">Nama Kelas (Contoh: Kelas 1)</label>
                <input type="text" required value={form.namaKelas} onChange={e => setForm({ ...form, namaKelas: e.target.value })} className="w-full p-2.5 border rounded-xl text-sm" />
              </div>
              <div>
                <label className="text-xs font-bold text-gray-600">Wali Kelas / Pengampu</label>
                <select value={form.waliKelas} onChange={e => setForm({ ...form, waliKelas: e.target.value })} className="w-full p-2.5 border rounded-xl text-sm">
                  {guruList.map(g => <option key={g.id} value={g.nama}>{g.nama}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs font-bold text-gray-600">Tahun Ajaran</label>
                <input type="text" required value={form.tahunAjaran} onChange={e => setForm({ ...form, tahunAjaran: e.target.value })} className="w-full p-2.5 border rounded-xl text-sm" />
              </div>
              <div className="flex justify-end gap-2 pt-3">
                <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2.5 border rounded-xl text-sm font-semibold">Batal</button>
                <button type="submit" className="px-4 py-2.5 bg-emerald-600 text-white rounded-xl text-sm font-bold">Simpan</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// KOMPONEN 8: TARGET HAFALAN PER KELAS (DAPAT DIEDIT ADMIN)
// ============================================================================
function TargetHafalanView({ currentUser, targetList, onToast, catatLog }) {
  const [editingTarget, setEditingTarget] = useState(null);
  const isAdmin = currentUser.role === 'Admin';

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      await updateDoc(doc(db, 'artifacts', appId, 'public', 'data', 'target_hafalan', editingTarget.id), {
        deskripsi: editingTarget.deskripsi,
        daftarSurah: editingTarget.daftarSurah,
        targetAyat: Number(editingTarget.targetAyat) || 100
      });
      await catatLog('Update Target Hafalan', `Mengubah target hafalan untuk ${editingTarget.kelas}`);
      onToast(`Target hafalan ${editingTarget.kelas} berhasil diperbarui!`);
      setEditingTarget(null);
    } catch (err) {
      onToast('Gagal menyimpan target hafalan.', 'error');
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl md:text-2xl font-extrabold text-gray-900">Target Hafalan Madrasah</h1>
        <p className="text-sm text-gray-500">Standar capaian hafalan Al-Qur'an siswa dari Kelas 1 hingga Kelas 6</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {targetList.map(t => (
          <div key={t.id} className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="px-3 py-1 bg-emerald-700 text-white rounded-xl font-extrabold text-sm">{t.kelas}</span>
                <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full">
                  Target: {t.targetAyat} Ayat
                </span>
              </div>
              <p className="text-sm font-bold text-gray-800 mt-3">{t.daftarSurah}</p>
              <p className="text-xs text-gray-600 mt-1.5 leading-relaxed">{t.deskripsi}</p>
            </div>

            {isAdmin && (
              <div className="mt-4 pt-3 border-t border-gray-100 flex justify-end">
                <button
                  onClick={() => setEditingTarget({ ...t })}
                  className="px-3.5 py-2 bg-amber-50 hover:bg-amber-100 text-amber-800 rounded-xl text-xs font-bold flex items-center gap-1.5"
                >
                  <Edit className="w-3.5 h-3.5" /> Edit Target {t.kelas}
                </button>
              </div>
            )}
          </div>
        ))}
      </div>

      {editingTarget && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl">
            <h3 className="text-lg font-extrabold mb-4">Edit Target Hafalan - {editingTarget.kelas}</h3>
            <form onSubmit={handleSave} className="space-y-3">
              <div>
                <label className="text-xs font-bold text-gray-600">Cakupan Surah / Materi Utama</label>
                <input type="text" required value={editingTarget.daftarSurah} onChange={e => setEditingTarget({ ...editingTarget, daftarSurah: e.target.value })} className="w-full p-2.5 border rounded-xl text-sm" />
              </div>
              <div>
                <label className="text-xs font-bold text-gray-600">Jumlah Target Ayat (Untuk Hitung Persentase)</label>
                <input type="number" min="1" required value={editingTarget.targetAyat} onChange={e => setEditingTarget({ ...editingTarget, targetAyat: e.target.value })} className="w-full p-2.5 border rounded-xl text-sm" />
              </div>
              <div>
                <label className="text-xs font-bold text-gray-600">Deskripsi Kebijakan Target Madrasah</label>
                <textarea rows="3" required value={editingTarget.deskripsi} onChange={e => setEditingTarget({ ...editingTarget, deskripsi: e.target.value })} className="w-full p-2.5 border rounded-xl text-sm" />
              </div>
              <div className="flex justify-end gap-2 pt-3">
                <button type="button" onClick={() => setEditingTarget(null)} className="px-4 py-2.5 border rounded-xl text-sm font-semibold">Batal</button>
                <button type="submit" className="px-4 py-2.5 bg-emerald-600 text-white rounded-xl text-sm font-bold">Simpan Target</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// KOMPONEN 9: LAPORAN, CETAK, UNDUH PDF & EXCEL (DENGAN KOP & TTD)
// ============================================================================
function LaporanView({ siswaList, guruList, kelasList, setoranList, targetList, schoolSettings, onToast }) {
  const [jenisLaporan, setJenisLaporan] = useState('per_kelas');
  const [selectedKelas, setSelectedKelas] = useState(kelasList[0]?.namaKelas || 'Kelas 1');
  const [selectedSiswaId, setSelectedSiswaId] = useState(siswaList[0]?.id || '');
  const [selectedTanggal, setSelectedTanggal] = useState(new Date().toISOString().split('T')[0]);
  const [selectedBulan, setSelectedBulan] = useState(new Date().toISOString().slice(0, 7));

  // Siapkan data laporan sesuai jenis yang dipilih
  const reportData = useMemo(() => {
    if (jenisLaporan === 'per_siswa') {
      const sw = siswaList.find(s => s.id === selectedSiswaId);
      const rows = setoranList.filter(s => s.siswaId === selectedSiswaId);
      return {
        title: `LAPORAN HAFALAN AL-QUR'AN PER SISWA`,
        subtitle: sw ? `Nama: ${sw.nama} | Kelas: ${sw.kelas} | NISN: ${sw.nisn}` : 'Semua Siswa',
        headers: ['No', 'Tanggal', 'Jenis Hafalan', 'Surah', 'Ayat', 'Nilai', 'Guru Penguji', 'Catatan'],
        rows: rows.map((r, i) => [i + 1, r.tanggal, r.jenis, r.surah, `${r.ayatMulai}-${r.ayatSelesai}`, r.nilai, r.guru, r.catatan])
      };
    }

    if (jenisLaporan === 'per_kelas') {
      const rows = setoranList.filter(s => s.kelas === selectedKelas);
      return {
        title: `LAPORAN SETORAN HAFALAN PER KELAS (${selectedKelas.toUpperCase()})`,
        subtitle: `Tahun Ajaran ${schoolSettings.tahunAjaran} - Semester ${schoolSettings.semester}`,
        headers: ['No', 'Tanggal', 'Nama Siswa', 'Surah', 'Ayat', 'Jenis', 'Nilai', 'Guru Penguji'],
        rows: rows.map((r, i) => [i + 1, r.tanggal, r.namaSiswa, r.surah, `${r.ayatMulai}-${r.ayatSelesai}`, r.jenis, r.nilai, r.guru])
      };
    }

    if (jenisLaporan === 'harian') {
      const rows = setoranList.filter(s => s.tanggal === selectedTanggal);
      return {
        title: `LAPORAN SETORAN HARIAN HAFALAN AL-QUR'AN`,
        subtitle: `Tanggal Setoran: ${selectedTanggal}`,
        headers: ['No', 'Nama Siswa', 'Kelas', 'Surah', 'Ayat', 'Nilai', 'Guru Penguji', 'Catatan'],
        rows: rows.map((r, i) => [i + 1, r.namaSiswa, r.kelas, r.surah, `${r.ayatMulai}-${r.ayatSelesai}`, r.nilai, r.guru, r.catatan])
      };
    }

    if (jenisLaporan === 'bulanan') {
      const rows = setoranList.filter(s => s.tanggal && s.tanggal.startsWith(selectedBulan));
      return {
        title: `LAPORAN SETORAN BULANAN HAFALAN AL-QUR'AN`,
        subtitle: `Periode Bulan: ${selectedBulan}`,
        headers: ['No', 'Tanggal', 'Nama Siswa', 'Kelas', 'Surah', 'Ayat', 'Nilai', 'Guru'],
        rows: rows.map((r, i) => [i + 1, r.tanggal, r.namaSiswa, r.kelas, r.surah, `${r.ayatMulai}-${r.ayatSelesai}`, r.nilai, r.guru])
      };
    }

    if (jenisLaporan === 'kinerja_guru') {
      return {
        title: `LAPORAN KINERJA SETORAN HAFALAN GURU TAHFIDZ`,
        subtitle: `Tahun Ajaran ${schoolSettings.tahunAjaran}`,
        headers: ['No', 'Nama Guru', 'Kelas Ampu', 'Total Menguji Setoran', 'Mumtaz', 'Jayyid Jiddan', 'Jayyid', 'Mengulang'],
        rows: guruList.map((g, i) => {
          const stGuru = setoranList.filter(s => s.guru === g.nama);
          return [
            i + 1,
            g.nama,
            g.kelasAmpu,
            `${stGuru.length} Setoran`,
            stGuru.filter(s => s.nilai === 'MUMTAZ').length,
            stGuru.filter(s => s.nilai === 'JAYYID JIDDAN').length,
            stGuru.filter(s => s.nilai === 'JAYYID').length,
            stGuru.filter(s => s.nilai === 'MENGULANG').length
          ];
        })
      };
    }

    // Default: Laporan Pencapaian Target & Perkembangan Semester
    return {
      title: `LAPORAN PERKEMBANGAN SEMESTER & PENCAPAIAN TARGET HAFALAN`,
      subtitle: `Semester ${schoolSettings.semester} Tahun Ajaran ${schoolSettings.tahunAjaran}`,
      headers: ['No', 'Nama Siswa', 'Kelas', 'Total Ayat Lulus', 'Target Kelas', 'Persentase', 'Status Hafalan'],
      rows: siswaList.map((sw, i) => {
        const ayat = setoranList
          .filter(s => s.siswaId === sw.id && s.nilai !== 'MENGULANG')
          .reduce((acc, cur) => acc + (Number(cur.jumlahAyat) || 0), 0);
        const targetObj = targetList.find(t => t.kelas === sw.kelas);
        const targetAyat = targetObj ? Number(targetObj.targetAyat) : 100;
        const persen = Math.min(100, Math.round((ayat / targetAyat) * 100));
        const status = persen >= 70 ? 'Tercapai / Lancar' : persen >= 30 ? 'Dalam Proses' : 'Perlu Bimbingan';
        return [i + 1, sw.nama, sw.kelas, `${ayat} Ayat`, `${targetAyat} Ayat`, `${persen}%`, status];
      })
    };
  }, [jenisLaporan, selectedKelas, selectedSiswaId, selectedTanggal, selectedBulan, siswaList, guruList, setoranList, targetList, schoolSettings]);

  // Unduh sebagai file Excel (.xls HTML table format agar rapi dibuka di Microsoft Excel)
  const handleDownloadExcel = () => {
    const tableHtml = `
      <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">
      <head><meta charset="utf-8" /></head>
      <body>
        <h3>${schoolSettings.namaMadrasah}</h3>
        <p>${schoolSettings.alamat}</p>
        <h4>${reportData.title}</h4>
        <p>${reportData.subtitle}</p>
        <table border="1">
          <thead>
            <tr>${reportData.headers.map(h => `<th style="background:#047857;color:white;">${h}</th>`).join('')}</tr>
          </thead>
          <tbody>
            ${reportData.rows.map(row => `<tr>${row.map(cell => `<td>${cell}</td>`).join('')}</tr>`).join('')}
          </tbody>
        </table>
      </body>
      </html>
    `;
    const blob = new Blob([tableHtml], { type: 'application/vnd.ms-excel' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Laporan_Hafalan_${jenisLaporan}_${new Date().toISOString().slice(0, 10)}.xls`;
    a.click();
    URL.revokeObjectURL(url);
    onToast('File Excel berhasil diunduh!');
  };

  // Cetak / Unduh PDF melalui dialog print browser yang bersih
  const handlePrintOrPdf = () => {
    window.print();
  };

  const namaGuruTtd = kelasList.find(k => k.namaKelas === selectedKelas)?.waliKelas || 'Guru Tahfidz / Wali Kelas';

  return (
    <div className="space-y-5">
      <div className="no-print flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl md:text-2xl font-extrabold text-gray-900">Laporan & Cetak</h1>
          <p className="text-sm text-gray-500">Pilih jenis laporan, lalu cetak langsung, simpan PDF, atau unduh Excel.</p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={handlePrintOrPdf}
            className="px-4 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-sm font-bold flex items-center gap-2 shadow"
          >
            <Printer className="w-4 h-4" /> Cetak / Unduh PDF
          </button>
          <button
            onClick={handleDownloadExcel}
            className="px-4 py-2.5 bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-sm font-bold flex items-center gap-2 shadow"
          >
            <FileSpreadsheet className="w-4 h-4" /> Unduh Excel
          </button>
        </div>
      </div>

      {/* Pilihan Jenis Laporan & Parameter */}
      <div className="no-print bg-white p-4 rounded-2xl shadow-sm border border-gray-100 grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-bold text-gray-600 uppercase mb-1.5">Jenis Laporan</label>
          <select
            value={jenisLaporan}
            onChange={(e) => setJenisLaporan(e.target.value)}
            className="w-full p-3 border border-gray-300 rounded-xl text-sm font-bold bg-white"
          >
            <option value="per_kelas">1. Laporan Hafalan Per Kelas</option>
            <option value="per_siswa">2. Laporan Hafalan Per Siswa</option>
            <option value="harian">3. Laporan Setoran Harian</option>
            <option value="bulanan">4. Laporan Setoran Bulanan</option>
            <option value="semester">5. Laporan Perkembangan Semester & Target</option>
            <option value="kinerja_guru">6. Laporan Kinerja Setoran Hafalan Guru</option>
          </select>
        </div>

        {jenisLaporan === 'per_kelas' && (
          <div>
            <label className="block text-xs font-bold text-gray-600 uppercase mb-1.5">Pilih Kelas</label>
            <select value={selectedKelas} onChange={e => setSelectedKelas(e.target.value)} className="w-full p-3 border border-gray-300 rounded-xl text-sm bg-white">
              {kelasList.map(k => <option key={k.id} value={k.namaKelas}>{k.namaKelas}</option>)}
            </select>
          </div>
        )}

        {jenisLaporan === 'per_siswa' && (
          <div>
            <label className="block text-xs font-bold text-gray-600 uppercase mb-1.5">Pilih Siswa</label>
            <select value={selectedSiswaId} onChange={e => setSelectedSiswaId(e.target.value)} className="w-full p-3 border border-gray-300 rounded-xl text-sm bg-white">
              {siswaList.map(s => <option key={s.id} value={s.id}>{s.nama} ({s.kelas})</option>)}
            </select>
          </div>
        )}

        {jenisLaporan === 'harian' && (
          <div>
            <label className="block text-xs font-bold text-gray-600 uppercase mb-1.5">Pilih Tanggal</label>
            <input type="date" value={selectedTanggal} onChange={e => setSelectedTanggal(e.target.value)} className="w-full p-3 border border-gray-300 rounded-xl text-sm" />
          </div>
        )}

        {jenisLaporan === 'bulanan' && (
          <div>
            <label className="block text-xs font-bold text-gray-600 uppercase mb-1.5">Pilih Bulan</label>
            <input type="month" value={selectedBulan} onChange={e => setSelectedBulan(e.target.value)} className="w-full p-3 border border-gray-300 rounded-xl text-sm" />
          </div>
        )}
      </div>

      {/* Area Dokumen Laporan Siap Cetak (Dengan Kop Madrasah & Tempat Tanda Tangan) */}
      <div className="bg-white p-6 md:p-8 rounded-2xl shadow-sm border border-gray-200 print-area">
        {/* KOP MADRASAH */}
        <div className="border-b-4 border-double border-gray-800 pb-4 mb-6 flex items-center justify-between gap-4">
          <div className="w-16 h-16 rounded-full bg-emerald-700 text-white flex items-center justify-center font-extrabold text-xl shrink-0">
            MI
          </div>
          <div className="text-center flex-1">
            <p className="text-xs font-bold uppercase tracking-widest text-gray-600">Majelis Pendidikan Dasar dan Menengah Muhammadiyah</p>
            <h2 className="text-xl md:text-2xl font-extrabold uppercase text-gray-900 mt-0.5">{schoolSettings.namaMadrasah}</h2>
            <p className="text-xs text-gray-600 mt-0.5">{schoolSettings.alamat} &bull; NPSN: {schoolSettings.npsn}</p>
          </div>
          <div className="w-16 hidden sm:block" />
        </div>

        {/* Judul Laporan */}
        <div className="text-center mb-6">
          <h3 className="text-base md:text-lg font-extrabold underline uppercase text-gray-900">{reportData.title}</h3>
          <p className="text-xs md:text-sm text-gray-600 mt-1">{reportData.subtitle}</p>
        </div>

        {/* Tabel Data Laporan */}
        <div className="overflow-x-auto">
          <table className="w-full border-collapse border border-gray-400 text-xs md:text-sm">
            <thead>
              <tr className="bg-emerald-50 text-gray-900">
                {reportData.headers.map((h, i) => (
                  <th key={i} className="border border-gray-400 p-2.5 text-left font-bold">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {reportData.rows.length === 0 ? (
                <tr>
                  <td colSpan={reportData.headers.length} className="border border-gray-400 p-6 text-center text-gray-500">
                    Tidak ada data pada periode/filter yang dipilih.
                  </td>
                </tr>
              ) : (
                reportData.rows.map((row, rIdx) => (
                  <tr key={rIdx}>
                    {row.map((cell, cIdx) => (
                      <td key={cIdx} className="border border-gray-400 p-2">{cell}</td>
                    ))}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Kolom Tanda Tangan Kepala Madrasah & Guru */}
        <div className="grid grid-cols-2 gap-8 mt-12 pt-4 text-xs md:text-sm">
          <div className="text-center">
            <p>Mengetahui,</p>
            <p className="font-bold">Kepala {schoolSettings.namaMadrasah}</p>
            <div className="h-20" />
            <p className="font-bold underline">{schoolSettings.kepalaMadrasah}</p>
            <p className="text-xs text-gray-600">NIP. {schoolSettings.nipKepala}</p>
          </div>

          <div className="text-center">
            <p>Utan, {new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
            <p className="font-bold">Guru Pengampu / Wali Kelas</p>
            <div className="h-20" />
            <p className="font-bold underline">{namaGuruTtd}</p>
            <p className="text-xs text-gray-600">Guru Tahfidz Al-Qur'an</p>
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// KOMPONEN 10: PENGATURAN MADRASAH, BACKUP & RESTORE DATABASE
// ============================================================================
function PengaturanBackupView({ schoolSettings, usersList, allData, riwayatLog, onToast, onConfirm, catatLog }) {
  const [settingsForm, setSettingsForm] = useState({ ...schoolSettings });
  const fileInputRef = useRef(null);

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    try {
      await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'settings', 'general'), settingsForm);
      await catatLog('Update Pengaturan', 'Memperbarui profil & identitas madrasah');
      onToast('Pengaturan madrasah berhasil disimpan!');
    } catch (err) {
      onToast('Gagal menyimpan pengaturan.', 'error');
    }
  };

  // Unduh Backup Database Lengkap (JSON)
  const handleBackupDownload = async () => {
    const backupPayload = {
      appName: 'SISTEM INFORMASI SETORAN HAFALAN AL-QURAN MI PLUS MUHAMMADIYAH UTAN',
      exportedAt: new Date().toISOString(),
      settings: schoolSettings,
      data: allData
    };
    const blob = new Blob([JSON.stringify(backupPayload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `BACKUP_TAHFIDZ_MI_UTAN_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    await catatLog('Backup Database', 'Mengunduh file cadangan database (.json)');
    onToast('File backup database berhasil diunduh!');
  };

  // Pulihkan Data dari File Backup JSON
  const handleRestoreFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target.result);
        if (!parsed.data || !parsed.data.siswa) {
          onToast('Format file backup tidak valid!', 'error');
          return;
        }

        onConfirm({
          title: 'Pulihkan Database dari Backup?',
          message: `Data dari backup tanggal ${parsed.exportedAt?.slice(0, 10) || 'terpilih'} akan dipulihkan ke database server. Lanjutkan?`,
          onConfirm: async () => {
            try {
              const collections = ['users', 'guru', 'siswa', 'kelas', 'target_hafalan', 'setoran_hafalan'];
              for (const colName of collections) {
                const items = parsed.data[colName] || [];
                for (const item of items) {
                  if (item.id) {
                    await setDoc(doc(db, 'artifacts', appId, 'public', 'data', colName, item.id), item);
                  }
                }
              }
              if (parsed.settings) {
                await setDoc(doc(db, 'artifacts', appId, 'public', 'data', 'settings', 'general'), parsed.settings);
              }
              await catatLog('Restore Database', 'Memulihkan database dari file backup JSON');
              onToast('Database berhasil dipulihkan dari file backup!');
            } catch (err) {
              console.error(err);
              onToast('Terjadi kesalahan saat memulihkan data.', 'error');
            }
          }
        });
      } catch (err) {
        onToast('Gagal membaca file backup JSON.', 'error');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl md:text-2xl font-extrabold text-gray-900">Pengaturan & Pencadangan Database</h1>
        <p className="text-sm text-gray-500">Kelola identitas madrasah untuk kop laporan serta cadangkan (backup) data secara berkala.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Form Pengaturan Identitas Madrasah */}
        <div className="lg:col-span-7 bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <h2 className="font-bold text-gray-800 text-base mb-4">Identitas Madrasah & Kop Laporan</h2>
          <form onSubmit={handleSaveSettings} className="space-y-3.5">
            <div>
              <label className="text-xs font-bold text-gray-600">Nama Madrasah</label>
              <input type="text" value={settingsForm.namaMadrasah} onChange={e => setSettingsForm({ ...settingsForm, namaMadrasah: e.target.value })} className="w-full p-2.5 border rounded-xl text-sm font-bold" />
            </div>
            <div>
              <label className="text-xs font-bold text-gray-600">Alamat Lengkap</label>
              <input type="text" value={settingsForm.alamat} onChange={e => setSettingsForm({ ...settingsForm, alamat: e.target.value })} className="w-full p-2.5 border rounded-xl text-sm" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-bold text-gray-600">NPSN</label>
                <input type="text" value={settingsForm.npsn} onChange={e => setSettingsForm({ ...settingsForm, npsn: e.target.value })} className="w-full p-2.5 border rounded-xl text-sm" />
              </div>
              <div>
                <label className="text-xs font-bold text-gray-600">Tahun Ajaran Aktif</label>
                <input type="text" value={settingsForm.tahunAjaran} onChange={e => setSettingsForm({ ...settingsForm, tahunAjaran: e.target.value })} className="w-full p-2.5 border rounded-xl text-sm" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-bold text-gray-600">Nama Kepala Madrasah</label>
                <input type="text" value={settingsForm.kepalaMadrasah} onChange={e => setSettingsForm({ ...settingsForm, kepalaMadrasah: e.target.value })} className="w-full p-2.5 border rounded-xl text-sm" />
              </div>
              <div>
                <label className="text-xs font-bold text-gray-600">NIP / NBM Kepala Madrasah</label>
                <input type="text" value={settingsForm.nipKepala} onChange={e => setSettingsForm({ ...settingsForm, nipKepala: e.target.value })} className="w-full p-2.5 border rounded-xl text-sm" />
              </div>
            </div>
            <button type="submit" className="px-5 py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-sm font-bold flex items-center gap-2">
              <Save className="w-4 h-4" /> Simpan Pengaturan Madrasah
            </button>
          </form>
        </div>

        {/* Backup & Restore Database */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 space-y-4">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-emerald-50 text-emerald-700 rounded-xl">
                <Database className="w-6 h-6" />
              </div>
              <div>
                <h2 className="font-bold text-gray-800 text-base">Backup & Pemulihan Data</h2>
                <p className="text-xs text-gray-500">Simpan salinan database ke komputer/HP</p>
              </div>
            </div>

            <button
              onClick={handleBackupDownload}
              className="w-full py-3.5 px-4 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl font-bold text-sm flex items-center justify-center gap-2 shadow"
            >
              <Download className="w-5 h-5" /> Unduh Backup Database (.JSON)
            </button>

            <div className="pt-3 border-t border-gray-100">
              <p className="text-xs font-semibold text-gray-600 mb-2">Pulihkan Data dari File Backup:</p>
              <input
                type="file"
                accept=".json"
                ref={fileInputRef}
                onChange={handleRestoreFile}
                className="hidden"
              />
              <button
                onClick={() => fileInputRef.current?.click()}
                className="w-full py-3 px-4 bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-300 rounded-xl font-bold text-sm flex items-center justify-center gap-2"
              >
                <Upload className="w-5 h-5" /> Pilih File & Pulihkan Database
              </button>
            </div>
          </div>

          {/* Log Aktivitas Sistem */}
          <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100">
            <h3 className="font-bold text-gray-800 text-sm mb-3">Log Aktivitas Pengguna Terbaru</h3>
            <div className="space-y-2 max-h-48 overflow-y-auto text-xs">
              {riwayatLog.length === 0 ? (
                <p className="text-gray-400">Belum ada catatan aktivitas.</p>
              ) : (
                riwayatLog.map(log => (
                  <div key={log.id} className="p-2.5 bg-gray-50 rounded-lg border border-gray-100">
                    <div className="flex justify-between font-bold text-gray-700">
                      <span>{log.aksi}</span>
                      <span className="text-emerald-700">{log.pengguna}</span>
                    </div>
                    <p className="text-gray-500 mt-0.5">{log.detail}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}