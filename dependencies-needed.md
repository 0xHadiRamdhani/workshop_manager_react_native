# Dependensi Tambahan untuk Workshop Manager

## Dependensi Utama:
1. **NativeBase** - UI Component Library
   ```bash
   npm install native-base react-native-svg react-native-safe-area-context
   ```

2. **AsyncStorage** - Penyimpanan Data Lokal
   ```bash
   npx expo install @react-native-async-storage/async-storage
   ```

3. **React Navigation** (sudah terinstall, tapi tambahan)
   ```bash
   npm install @react-navigation/stack
   ```

4. **PDF Generator** - Untuk faktur/kwitansi
   ```bash
   npm install react-native-pdf-lib
   npx expo install expo-sharing
   ```

5. **Date Picker** - Untuk tanggal servis
   ```bash
   npx expo install @react-native-community/datetimepicker
   ```

6. **Form Validation**
   ```bash
   npm install react-hook-form yup @hookform/resolvers
   ```

7. **State Management** (React Context)
   - Sudah tersedia di React Native

## Struktur Proyek yang Direncanakan:

```
workshop-manager/
├── app/
│   ├── (auth)/          # Halaman autentikasi
│   │   ├── login.tsx
│   │   └── register.tsx
│   ├── (tabs)/          # Halaman utama setelah login
│   │   ├── _layout.tsx
│   │   ├── dashboard.tsx
│   │   ├── customers.tsx
│   │   ├── inventory.tsx
│   │   ├── service-orders.tsx
│   │   └── mechanics.tsx
│   ├── (admin)/         # Halaman admin only
│   │   ├── reports.tsx
│   │   └── settings.tsx
│   └── _layout.tsx
├── components/
│   ├── ui/             # Komponen UI reusable
│   ├── forms/          # Form components
│   └── cards/          # Card components
├── contexts/           # React Context untuk state management
├── services/           # Business logic & data access
├── types/              # TypeScript types
├── utils/              # Utility functions
└── constants/          # App constants
```

## Model Data yang Akan Dibuat:

1. **User** - Admin & Mechanic
2. **Customer** - Data pelanggan
3. **Motorcycle** - Data motor
4. **Part** - Suku cadang
5. **ServiceOrder** - Pesanan servis
6. **ServiceItem** - Item servis (jasa & parts)
7. **Payment** - Pembayaran

## Tema Warna Workshop:
- Primary: #FF6B35 (Orange)
- Secondary: #004E89 (Blue)
- Accent: #FFD23F (Yellow)
- Success: #4CAF50 (Green)
- Error: #F44336 (Red)