import { CuratedAyah, SurahMeta } from '../types/quran';

export const SURAHS: SurahMeta[] = [
  { number: 1, name: 'الفاتحة', englishName: 'Al-Fatihah', englishMeaning: 'The Opening', malayMeaning: 'Pembukaan', numberOfAyahs: 7, revelationType: 'Meccan', juz: 1 },
  { number: 2, name: 'البقرة', englishName: 'Al-Baqarah', englishMeaning: 'The Cow', malayMeaning: 'Lembu Betina', numberOfAyahs: 286, revelationType: 'Medinan', juz: 1 },
  { number: 3, name: 'آل عمران', englishName: 'Ali Imran', englishMeaning: 'Family of Imran', malayMeaning: 'Keluarga Imran', numberOfAyahs: 200, revelationType: 'Medinan', juz: 3 },
  { number: 4, name: 'النساء', englishName: 'An-Nisa', englishMeaning: 'The Women', malayMeaning: 'Wanita', numberOfAyahs: 176, revelationType: 'Medinan', juz: 4 },
  { number: 5, name: 'المائدة', englishName: 'Al-Maidah', englishMeaning: 'The Table Spread', malayMeaning: 'Hidangan', numberOfAyahs: 120, revelationType: 'Medinan', juz: 6 },
  { number: 6, name: 'الأنعام', englishName: 'Al-Anam', englishMeaning: 'The Cattle', malayMeaning: 'Binatang Ternak', numberOfAyahs: 165, revelationType: 'Meccan', juz: 7 },
  { number: 7, name: 'الأعراف', englishName: 'Al-Araf', englishMeaning: 'The Heights', malayMeaning: 'Tempat Tertinggi', numberOfAyahs: 206, revelationType: 'Meccan', juz: 8 },
  { number: 8, name: 'الأنفال', englishName: 'Al-Anfal', englishMeaning: 'The Spoils of War', malayMeaning: 'Rampasan Perang', numberOfAyahs: 75, revelationType: 'Medinan', juz: 9 },
  { number: 9, name: 'التوبة', englishName: 'At-Tawbah', englishMeaning: 'The Repentance', malayMeaning: 'Pengampunan', numberOfAyahs: 129, revelationType: 'Medinan', juz: 10 },
  { number: 10, name: 'يونس', englishName: 'Yunus', englishMeaning: 'Jonah', malayMeaning: 'Nabi Yunus', numberOfAyahs: 109, revelationType: 'Meccan', juz: 11 },
  { number: 11, name: 'هود', englishName: 'Hud', englishMeaning: 'Hud', malayMeaning: 'Nabi Hud', numberOfAyahs: 123, revelationType: 'Meccan', juz: 11 },
  { number: 12, name: 'يوسف', englishName: 'Yusuf', englishMeaning: 'Joseph', malayMeaning: 'Nabi Yusuf', numberOfAyahs: 111, revelationType: 'Meccan', juz: 12 },
  { number: 13, name: 'الرعد', englishName: 'Ar-Rad', englishMeaning: 'The Thunder', malayMeaning: 'Guruh', numberOfAyahs: 43, revelationType: 'Medinan', juz: 13 },
  { number: 14, name: 'إبراهيم', englishName: 'Ibrahim', englishMeaning: 'Abraham', malayMeaning: 'Nabi Ibrahim', numberOfAyahs: 52, revelationType: 'Meccan', juz: 13 },
  { number: 15, name: 'الحجر', englishName: 'Al-Hijr', englishMeaning: 'The Rocky Tract', malayMeaning: 'Al-Hijr', numberOfAyahs: 99, revelationType: 'Meccan', juz: 14 },
  { number: 16, name: 'النحل', englishName: 'An-Nahl', englishMeaning: 'The Bee', malayMeaning: 'Lebah', numberOfAyahs: 128, revelationType: 'Meccan', juz: 14 },
  { number: 17, name: 'الإسراء', englishName: 'Al-Isra', englishMeaning: 'The Night Journey', malayMeaning: 'Perjalanan Malam', numberOfAyahs: 111, revelationType: 'Meccan', juz: 15 },
  { number: 18, name: 'الكهف', englishName: 'Al-Kahf', englishMeaning: 'The Cave', malayMeaning: 'Gua', numberOfAyahs: 110, revelationType: 'Meccan', juz: 15 },
  { number: 19, name: 'مريم', englishName: 'Maryam', englishMeaning: 'Mary', malayMeaning: 'Maryam', numberOfAyahs: 98, revelationType: 'Meccan', juz: 16 },
  { number: 20, name: 'طه', englishName: 'Ta-Ha', englishMeaning: 'Ta-Ha', malayMeaning: 'Taha', numberOfAyahs: 135, revelationType: 'Meccan', juz: 16 },
  { number: 21, name: 'الأنبياء', englishName: 'Al-Anbiya', englishMeaning: 'The Prophets', malayMeaning: 'Para Nabi', numberOfAyahs: 112, revelationType: 'Meccan', juz: 17 },
  { number: 22, name: 'الحج', englishName: 'Al-Hajj', englishMeaning: 'The Pilgrimage', malayMeaning: 'Haji', numberOfAyahs: 78, revelationType: 'Medinan', juz: 17 },
  { number: 23, name: 'المؤمنون', englishName: 'Al-Muminun', englishMeaning: 'The Believers', malayMeaning: 'Orang-orang Beriman', numberOfAyahs: 118, revelationType: 'Meccan', juz: 18 },
  { number: 24, name: 'النور', englishName: 'An-Nur', englishMeaning: 'The Light', malayMeaning: 'Cahaya', numberOfAyahs: 64, revelationType: 'Medinan', juz: 18 },
  { number: 25, name: 'الفرقان', englishName: 'Al-Furqan', englishMeaning: 'The Criterion', malayMeaning: 'Pembeza', numberOfAyahs: 77, revelationType: 'Meccan', juz: 18 },
  { number: 26, name: 'الشعراء', englishName: 'Ash-Shuara', englishMeaning: 'The Poets', malayMeaning: 'Para Penyair', numberOfAyahs: 227, revelationType: 'Meccan', juz: 19 },
  { number: 27, name: 'النمل', englishName: 'An-Naml', englishMeaning: 'The Ant', malayMeaning: 'Semut', numberOfAyahs: 93, revelationType: 'Meccan', juz: 19 },
  { number: 28, name: 'القصص', englishName: 'Al-Qasas', englishMeaning: 'The Stories', malayMeaning: 'Kisah-kisah', numberOfAyahs: 88, revelationType: 'Meccan', juz: 20 },
  { number: 29, name: 'العنكبوت', englishName: 'Al-Ankabut', englishMeaning: 'The Spider', malayMeaning: 'Labah-labah', numberOfAyahs: 69, revelationType: 'Meccan', juz: 20 },
  { number: 30, name: 'الروم', englishName: 'Ar-Rum', englishMeaning: 'The Romans', malayMeaning: 'Bangsa Rom', numberOfAyahs: 60, revelationType: 'Meccan', juz: 21 },
  { number: 31, name: 'لقمان', englishName: 'Luqman', englishMeaning: 'Luqman', malayMeaning: 'Luqman', numberOfAyahs: 34, revelationType: 'Meccan', juz: 21 },
  { number: 32, name: 'السجدة', englishName: 'As-Sajdah', englishMeaning: 'The Prostration', malayMeaning: 'Sujud', numberOfAyahs: 30, revelationType: 'Meccan', juz: 21 },
  { number: 33, name: 'الأحزاب', englishName: 'Al-Ahzab', englishMeaning: 'The Combined Forces', malayMeaning: 'Golongan Bersekutu', numberOfAyahs: 73, revelationType: 'Medinan', juz: 21 },
  { number: 34, name: 'سبإ', englishName: 'Saba', englishMeaning: 'Sheba', malayMeaning: 'Kaum Saba', numberOfAyahs: 54, revelationType: 'Meccan', juz: 22 },
  { number: 35, name: 'فاطر', englishName: 'Fatir', englishMeaning: 'Originator', malayMeaning: 'Pencipta', numberOfAyahs: 45, revelationType: 'Meccan', juz: 22 },
  { number: 36, name: 'يس', englishName: 'Ya-Sin', englishMeaning: 'Ya Sin', malayMeaning: 'Yasin', numberOfAyahs: 83, revelationType: 'Meccan', juz: 22 },
  { number: 37, name: 'الصافات', englishName: 'As-Saffat', englishMeaning: 'Those Ranged in Ranks', malayMeaning: 'Yang Bersaf-saf', numberOfAyahs: 182, revelationType: 'Meccan', juz: 23 },
  { number: 38, name: 'ص', englishName: 'Sad', englishMeaning: 'The Letter Sad', malayMeaning: 'Sad', numberOfAyahs: 88, revelationType: 'Meccan', juz: 23 },
  { number: 39, name: 'الزمر', englishName: 'Az-Zumar', englishMeaning: 'The Troops', malayMeaning: 'Rombongan', numberOfAyahs: 75, revelationType: 'Meccan', juz: 23 },
  { number: 40, name: 'غافر', englishName: 'Ghafir', englishMeaning: 'The Forgiver', malayMeaning: 'Yang Mengampuni', numberOfAyahs: 85, revelationType: 'Meccan', juz: 24 },
  { number: 41, name: 'فصلت', englishName: 'Fussilat', englishMeaning: 'Explained in Detail', malayMeaning: 'Yang Dijelaskan', numberOfAyahs: 54, revelationType: 'Meccan', juz: 24 },
  { number: 42, name: 'الشورى', englishName: 'Ash-Shuraa', englishMeaning: 'The Consultation', malayMeaning: 'Mesyuarat', numberOfAyahs: 53, revelationType: 'Meccan', juz: 25 },
  { number: 43, name: 'الزخرف', englishName: 'Az-Zukhruf', englishMeaning: 'The Ornaments of Gold', malayMeaning: 'Perhiasan', numberOfAyahs: 89, revelationType: 'Meccan', juz: 25 },
  { number: 44, name: 'الدخان', englishName: 'Ad-Dukhan', englishMeaning: 'The Smoke', malayMeaning: 'Asap', numberOfAyahs: 59, revelationType: 'Meccan', juz: 25 },
  { number: 45, name: 'الجاثية', englishName: 'Al-Jathiyah', englishMeaning: 'The Crouching', malayMeaning: 'Yang Berlutut', numberOfAyahs: 37, revelationType: 'Meccan', juz: 25 },
  { number: 46, name: 'الأحقاف', englishName: 'Al-Ahqaf', englishMeaning: 'The Wind-Curved Sandhills', malayMeaning: 'Bukit-bukit Pasir', numberOfAyahs: 35, revelationType: 'Meccan', juz: 26 },
  { number: 47, name: 'محمد', englishName: 'Muhammad', englishMeaning: 'Muhammad', malayMeaning: 'Nabi Muhammad', numberOfAyahs: 38, revelationType: 'Medinan', juz: 26 },
  { number: 48, name: 'الفتح', englishName: 'Al-Fath', englishMeaning: 'The Victory', malayMeaning: 'Kemenangan', numberOfAyahs: 29, revelationType: 'Medinan', juz: 26 },
  { number: 49, name: 'الحجرات', englishName: 'Al-Hujurat', englishMeaning: 'The Rooms', malayMeaning: 'Bilik-bilik', numberOfAyahs: 18, revelationType: 'Medinan', juz: 26 },
  { number: 50, name: 'ق', englishName: 'Qaf', englishMeaning: 'The Letter Qaf', malayMeaning: 'Qaf', numberOfAyahs: 45, revelationType: 'Meccan', juz: 26 },
  { number: 51, name: 'الذاريات', englishName: 'Adh-Dhariyat', englishMeaning: 'The Winnowing Winds', malayMeaning: 'Angin yang Menerbangkan', numberOfAyahs: 60, revelationType: 'Meccan', juz: 26 },
  { number: 52, name: 'الطور', englishName: 'At-Tur', englishMeaning: 'The Mount', malayMeaning: 'Bukit Tursina', numberOfAyahs: 49, revelationType: 'Meccan', juz: 27 },
  { number: 53, name: 'النجم', englishName: 'An-Najm', englishMeaning: 'The Star', malayMeaning: 'Bintang', numberOfAyahs: 62, revelationType: 'Meccan', juz: 27 },
  { number: 54, name: 'القمر', englishName: 'Al-Qamar', englishMeaning: 'The Moon', malayMeaning: 'Bulan', numberOfAyahs: 55, revelationType: 'Meccan', juz: 27 },
  { number: 55, name: 'الرحمن', englishName: 'Ar-Rahman', englishMeaning: 'The Beneficent', malayMeaning: 'Yang Maha Pemurah', numberOfAyahs: 78, revelationType: 'Medinan', juz: 27 },
  { number: 56, name: 'الواقعة', englishName: 'Al-Waqiah', englishMeaning: 'The Inevitable', malayMeaning: 'Hari Kiamat', numberOfAyahs: 96, revelationType: 'Meccan', juz: 27 },
  { number: 57, name: 'الحديد', englishName: 'Al-Hadid', englishMeaning: 'The Iron', malayMeaning: 'Besi', numberOfAyahs: 29, revelationType: 'Medinan', juz: 27 },
  { number: 58, name: 'المجادلة', englishName: 'Al-Mujadila', englishMeaning: 'The Pleading Woman', malayMeaning: 'Wanita yang Mengadu', numberOfAyahs: 22, revelationType: 'Medinan', juz: 28 },
  { number: 59, name: 'الحشر', englishName: 'Al-Hashr', englishMeaning: 'The Exile', malayMeaning: 'Pengusiran', numberOfAyahs: 24, revelationType: 'Medinan', juz: 28 },
  { number: 60, name: 'الممتحنة', englishName: 'Al-Mumtahanah', englishMeaning: 'She That Is Examined', malayMeaning: 'Wanita yang Diuji', numberOfAyahs: 13, revelationType: 'Medinan', juz: 28 },
  { number: 61, name: 'الصف', englishName: 'As-Saf', englishMeaning: 'The Ranks', malayMeaning: 'Barisan', numberOfAyahs: 14, revelationType: 'Medinan', juz: 28 },
  { number: 62, name: 'الجمعة', englishName: 'Al-Jumuah', englishMeaning: 'The Congregation', malayMeaning: 'Hari Jumaat', numberOfAyahs: 11, revelationType: 'Medinan', juz: 28 },
  { number: 63, name: 'المنافقون', englishName: 'Al-Munafiqun', englishMeaning: 'The Hypocrites', malayMeaning: 'Orang Munafik', numberOfAyahs: 11, revelationType: 'Medinan', juz: 28 },
  { number: 64, name: 'التغابن', englishName: 'At-Taghabun', englishMeaning: 'The Mutual Disillusion', malayMeaning: 'Hari Dinampakkan Kesalahan', numberOfAyahs: 18, revelationType: 'Medinan', juz: 28 },
  { number: 65, name: 'الطلاق', englishName: 'At-Talaq', englishMeaning: 'The Divorce', malayMeaning: 'Talak', numberOfAyahs: 12, revelationType: 'Medinan', juz: 28 },
  { number: 66, name: 'التحريم', englishName: 'At-Tahrim', englishMeaning: 'The Prohibition', malayMeaning: 'Mengharamkan', numberOfAyahs: 12, revelationType: 'Medinan', juz: 28 },
  { number: 67, name: 'الملك', englishName: 'Al-Mulk', englishMeaning: 'The Sovereignty', malayMeaning: 'Kerajaan', numberOfAyahs: 30, revelationType: 'Meccan', juz: 29 },
  { number: 68, name: 'القلم', englishName: 'Al-Qalam', englishMeaning: 'The Pen', malayMeaning: 'Pena', numberOfAyahs: 52, revelationType: 'Meccan', juz: 29 },
  { number: 69, name: 'الحاقة', englishName: 'Al-Haqqah', englishMeaning: 'The Reality', malayMeaning: 'Hari Kiamat', numberOfAyahs: 52, revelationType: 'Meccan', juz: 29 },
  { number: 70, name: 'المعارج', englishName: 'Al-Maarij', englishMeaning: 'The Ascending Stairways', malayMeaning: 'Tempat-tempat Naik', numberOfAyahs: 44, revelationType: 'Meccan', juz: 29 },
  { number: 71, name: 'نوح', englishName: 'Nuh', englishMeaning: 'Noah', malayMeaning: 'Nabi Nuh', numberOfAyahs: 28, revelationType: 'Meccan', juz: 29 },
  { number: 72, name: 'الجن', englishName: 'Al-Jinn', englishMeaning: 'The Jinn', malayMeaning: 'Jin', numberOfAyahs: 28, revelationType: 'Meccan', juz: 29 },
  { number: 73, name: 'المزمل', englishName: 'Al-Muzzammil', englishMeaning: 'The Enshrouded One', malayMeaning: 'Orang yang Berselimut', numberOfAyahs: 20, revelationType: 'Meccan', juz: 29 },
  { number: 74, name: 'المدثر', englishName: 'Al-Muddaththir', englishMeaning: 'The Cloaked One', malayMeaning: 'Orang yang Berkemul', numberOfAyahs: 56, revelationType: 'Meccan', juz: 29 },
  { number: 75, name: 'القيامة', englishName: 'Al-Qiyamah', englishMeaning: 'The Resurrection', malayMeaning: 'Hari Kiamat', numberOfAyahs: 40, revelationType: 'Meccan', juz: 29 },
  { number: 76, name: 'الإنسان', englishName: 'Al-Insan', englishMeaning: 'The Man', malayMeaning: 'Manusia', numberOfAyahs: 31, revelationType: 'Medinan', juz: 29 },
  { number: 77, name: 'المرسلات', englishName: 'Al-Mursalat', englishMeaning: 'The Emissaries', malayMeaning: 'Malaikat yang Diutus', numberOfAyahs: 50, revelationType: 'Meccan', juz: 29 },
  { number: 78, name: 'النبإ', englishName: 'An-Naba', englishMeaning: 'The Tidings', malayMeaning: 'Berita Besar', numberOfAyahs: 40, revelationType: 'Meccan', juz: 30 },
  { number: 79, name: 'النازعات', englishName: 'An-Naziat', englishMeaning: 'Those Who Drag Forth', malayMeaning: 'Malaikat yang Mencabut', numberOfAyahs: 46, revelationType: 'Meccan', juz: 30 },
  { number: 80, name: 'عبس', englishName: 'Abasa', englishMeaning: 'He Frowned', malayMeaning: 'Ia Bermasam Muka', numberOfAyahs: 42, revelationType: 'Meccan', juz: 30 },
  { number: 81, name: 'التكوير', englishName: 'At-Takwir', englishMeaning: 'The Overthrowing', malayMeaning: 'Menggulung', numberOfAyahs: 29, revelationType: 'Meccan', juz: 30 },
  { number: 82, name: 'الإنفطار', englishName: 'Al-Infitar', englishMeaning: 'The Cleaving', malayMeaning: 'Terbelah', numberOfAyahs: 19, revelationType: 'Meccan', juz: 30 },
  { number: 83, name: 'المطففين', englishName: 'Al-Mutaffifin', englishMeaning: 'The Defrauding', malayMeaning: 'Orang yang Curang', numberOfAyahs: 36, revelationType: 'Meccan', juz: 30 },
  { number: 84, name: 'الإنشقاق', englishName: 'Al-Inshiqaq', englishMeaning: 'The Sundering', malayMeaning: 'Terbelah', numberOfAyahs: 25, revelationType: 'Meccan', juz: 30 },
  { number: 85, name: 'البروج', englishName: 'Al-Buruj', englishMeaning: 'The Mansions of the Stars', malayMeaning: 'Gugusan Bintang', numberOfAyahs: 22, revelationType: 'Meccan', juz: 30 },
  { number: 86, name: 'الطارق', englishName: 'At-Tariq', englishMeaning: 'The Morning Star', malayMeaning: 'Yang Datang di Malam Hari', numberOfAyahs: 17, revelationType: 'Meccan', juz: 30 },
  { number: 87, name: 'الأعلى', englishName: 'Al-Ala', englishMeaning: 'The Most High', malayMeaning: 'Yang Paling Tinggi', numberOfAyahs: 19, revelationType: 'Meccan', juz: 30 },
  { number: 88, name: 'الغاشية', englishName: 'Al-Ghashiyah', englishMeaning: 'The Overwhelming', malayMeaning: 'Hari Pembalasan', numberOfAyahs: 26, revelationType: 'Meccan', juz: 30 },
  { number: 89, name: 'الفجر', englishName: 'Al-Fajr', englishMeaning: 'The Dawn', malayMeaning: 'Fajar', numberOfAyahs: 30, revelationType: 'Meccan', juz: 30 },
  { number: 90, name: 'البلد', englishName: 'Al-Balad', englishMeaning: 'The City', malayMeaning: 'Negeri', numberOfAyahs: 20, revelationType: 'Meccan', juz: 30 },
  { number: 91, name: 'الشمس', englishName: 'Ash-Shams', englishMeaning: 'The Sun', malayMeaning: 'Matahari', numberOfAyahs: 15, revelationType: 'Meccan', juz: 30 },
  { number: 92, name: 'الليل', englishName: 'Al-Layl', englishMeaning: 'The Night', malayMeaning: 'Malam', numberOfAyahs: 21, revelationType: 'Meccan', juz: 30 },
  { number: 93, name: 'الضحى', englishName: 'Ad-Duhaa', englishMeaning: 'The Morning Hours', malayMeaning: 'Waktu Dhuha', numberOfAyahs: 11, revelationType: 'Meccan', juz: 30 },
  { number: 94, name: 'الشرح', englishName: 'Ash-Sharh', englishMeaning: 'The Relief', malayMeaning: 'Melapangkan', numberOfAyahs: 8, revelationType: 'Meccan', juz: 30 },
  { number: 95, name: 'التين', englishName: 'At-Tin', englishMeaning: 'The Fig', malayMeaning: 'Buah Tin', numberOfAyahs: 8, revelationType: 'Meccan', juz: 30 },
  { number: 96, name: 'العلق', englishName: 'Al-Alaq', englishMeaning: 'The Clot', malayMeaning: 'Segumpal Darah', numberOfAyahs: 19, revelationType: 'Meccan', juz: 30 },
  { number: 97, name: 'القدر', englishName: 'Al-Qadr', englishMeaning: 'The Power', malayMeaning: 'Kemuliaan', numberOfAyahs: 5, revelationType: 'Meccan', juz: 30 },
  { number: 98, name: 'البينة', englishName: 'Al-Bayyinah', englishMeaning: 'The Clear Proof', malayMeaning: 'Pembuktian', numberOfAyahs: 8, revelationType: 'Medinan', juz: 30 },
  { number: 99, name: 'الزلزلة', englishName: 'Az-Zalzalah', englishMeaning: 'The Earthquake', malayMeaning: 'Kegoncangan', numberOfAyahs: 8, revelationType: 'Medinan', juz: 30 },
  { number: 100, name: 'العاديات', englishName: 'Al-Adiyat', englishMeaning: 'The Courser', malayMeaning: 'Kuda Perang yang Berlari', numberOfAyahs: 11, revelationType: 'Meccan', juz: 30 },
  { number: 101, name: 'القارعة', englishName: 'Al-Qariah', englishMeaning: 'The Calamity', malayMeaning: 'Hari Kiamat', numberOfAyahs: 11, revelationType: 'Meccan', juz: 30 },
  { number: 102, name: 'التكاثر', englishName: 'At-Takathur', englishMeaning: 'The Rivalry in World Increase', malayMeaning: 'Bermegah-megahan', numberOfAyahs: 8, revelationType: 'Meccan', juz: 30 },
  { number: 103, name: 'العصر', englishName: 'Al-Asr', englishMeaning: 'The Declining Day', malayMeaning: 'Masa', numberOfAyahs: 3, revelationType: 'Meccan', juz: 30 },
  { number: 104, name: 'الهمزة', englishName: 'Al-Humazah', englishMeaning: 'The Traducer', malayMeaning: 'Pengumpat', numberOfAyahs: 9, revelationType: 'Meccan', juz: 30 },
  { number: 105, name: 'الفيل', englishName: 'Al-Fil', englishMeaning: 'The Elephant', malayMeaning: 'Gajah', numberOfAyahs: 5, revelationType: 'Meccan', juz: 30 },
  { number: 106, name: 'قريش', englishName: 'Quraysh', englishMeaning: 'Quraysh', malayMeaning: 'Suku Quraisy', numberOfAyahs: 4, revelationType: 'Meccan', juz: 30 },
  { number: 107, name: 'الماعون', englishName: 'Al-Maun', englishMeaning: 'The Small Kindnesses', malayMeaning: 'Barang yang Berguna', numberOfAyahs: 7, revelationType: 'Meccan', juz: 30 },
  { number: 108, name: 'الكوثر', englishName: 'Al-Kawthar', englishMeaning: 'The Abundance', malayMeaning: 'Nikmat yang Berlimpah', numberOfAyahs: 3, revelationType: 'Meccan', juz: 30 },
  { number: 109, name: 'الكافرون', englishName: 'Al-Kafirun', englishMeaning: 'The Disbelievers', malayMeaning: 'Orang-orang Kafir', numberOfAyahs: 6, revelationType: 'Meccan', juz: 30 },
  { number: 110, name: 'النصر', englishName: 'An-Nasr', englishMeaning: 'The Divine Support', malayMeaning: 'Pertolongan', numberOfAyahs: 3, revelationType: 'Medinan', juz: 30 },
  { number: 111, name: 'المسد', englishName: 'Al-Masad', englishMeaning: 'The Palm Fiber', malayMeaning: 'Gejolak Api', numberOfAyahs: 5, revelationType: 'Meccan', juz: 30 },
  { number: 112, name: 'الإخلاص', englishName: 'Al-Ikhlas', englishMeaning: 'The Sincerity', malayMeaning: 'Keikhlasan', numberOfAyahs: 4, revelationType: 'Meccan', juz: 30 },
  { number: 113, name: 'الفلق', englishName: 'Al-Falaq', englishMeaning: 'The Daybreak', malayMeaning: 'Waktu Subuh', numberOfAyahs: 5, revelationType: 'Meccan', juz: 30 },
  { number: 114, name: 'الناس', englishName: 'An-Nas', englishMeaning: 'Mankind', malayMeaning: 'Manusia', numberOfAyahs: 6, revelationType: 'Meccan', juz: 30 },
];

export const JUZ_AMMA_SURAHS = SURAHS.filter((s) => s.number >= 78);

export function getSurahMeta(surahNumber: number): SurahMeta {
  return SURAHS.find((s) => s.number === surahNumber) || SURAHS[0];
}

// Compute exact global Ayah number (1..6236) deterministically
const SURAH_OFFSETS: number[] = (() => {
  const offsets: number[] = [0];
  let total = 0;
  for (const s of SURAHS) {
    offsets.push(total);
    total += s.numberOfAyahs;
  }
  return offsets;
})();

export function getGlobalAyahNumber(surahNumber: number, ayahInSurah: number): number {
  const safeSurah = Math.max(1, Math.min(114, surahNumber));
  return SURAH_OFFSETS[safeSurah] + ayahInSurah;
}

export const CURATED_AYAHS_OF_THE_DAY: CuratedAyah[] = [
  {
    surahNumber: 94,
    ayahNumber: 5,
    globalNumber: getGlobalAyahNumber(94, 5),
    arabic: 'فَإِنَّ مَعَ ٱلْعُسْرِ يُسْرًا',
    transliteration: "Fa inna ma'al 'usri yusraa",
    translationEn: 'For indeed, with hardship [will be] ease.',
    translationMs: 'Oleh itu, maka (tetapkanlah kepercayaanmu) bahawa sesungguhnya tiap-tiap kesukaran disertai kemudahan.',
    theme: 'Sabr',
  },
  {
    surahNumber: 2,
    ayahNumber: 152,
    globalNumber: getGlobalAyahNumber(2, 152),
    arabic: 'فَٱذْكُرُونِىٓ أَذْكُرْكُمْ وَٱشْكُرُوا۟ لِى وَلَا تَكْفُرُونِ',
    transliteration: 'Fadhkuroonee adhkurkum washkuroo lee wa laa takfuroon',
    translationEn: 'So remember Me; I will remember you. And be grateful to Me and do not deny Me.',
    translationMs: 'Oleh itu ingatlah kamu kepadaKu (dengan mematuhi hukum dan undang-undangKu), supaya Aku membalas kamu dengan kebaikan; dan bersyukurlah kamu kepadaKu dan janganlah kamu kufur (akan nikmatKu).',
    theme: 'Shukr',
  },
  {
    surahNumber: 13,
    ayahNumber: 28,
    globalNumber: getGlobalAyahNumber(13, 28),
    arabic: 'ٱلَّذِينَ ءَامَنُوا۟ وَتَطْمَئِنُّ قُلُوبُهُم بِذِكْرِ ٱللَّهِ ۗ أَلَا بِذِكْرِ ٱللَّهِ تَطْمَئِنُّ ٱلْقُلُوبُ',
    transliteration: "Alladheena aamanoo wa tatma'innu quloobuhum bidhikril laah; alaa bidhikril laahi tatma'innul quloob",
    translationEn: 'Those who have believed and whose hearts are assured by the remembrance of Allah. Unquestionably, by the remembrance of Allah hearts are assured.',
    translationMs: '(Iaitu) orang-orang yang beriman dan tenang tenteram hati mereka dengan zikrullah. Ketahuilah dengan "zikrullah" itu, tenang tenteramlah hati manusia.',
    theme: 'Tawakkul',
  },
  {
    surahNumber: 65,
    ayahNumber: 3,
    globalNumber: getGlobalAyahNumber(65, 3),
    arabic: 'وَمَن يَتَوَكَّلْ عَلَى ٱللَّهِ فَهُوَ حَسْبُهُۥٓ ۚ إِنَّ ٱللَّهَ بَٰلِغُ أَمْرِهِۦ ۚ قَدْ جَعَلَ ٱللَّهُ لِكُلِّ شَىْءٍ قَدْرًا',
    transliteration: "Wa mai yatawakkal 'alal laahi fahuwa hasbuh; innal laaha baalighu amrih; qad ja'alal laahu likulli shai'in qadraa",
    translationEn: 'And whoever relies upon Allah - then He is sufficient for him. Indeed, Allah will accomplish His purpose. Allah has already set for everything a [decreed] extent.',
    translationMs: 'Dan (ingatlah), sesiapa berserah diri bulat-bulat kepada Allah, maka Allah cukuplah baginya (untuk menolong dan menyelamatkannya). Sesungguhnya Allah tetap melakukan segala perkara yang dikehendakiNya.',
    theme: 'Tawakkul',
  },
  {
    surahNumber: 93,
    ayahNumber: 3,
    globalNumber: getGlobalAyahNumber(93, 3),
    arabic: 'مَا وَدَّعَكَ رَبُّكَ وَمَا قَلَىٰ',
    transliteration: 'Maa wadda‘aka Rabbuka wa maa qalaa',
    translationEn: 'Your Lord has not taken leave of you, [O Muhammad], nor has He detested [you].',
    translationMs: 'Tuhanmu tidak meninggalkanmu, dan Ia tidak benci (kepadamu, sebagaimana yang dituduh oleh kaum musyrik).',
    theme: 'Rahmah',
  },
  {
    surahNumber: 14,
    ayahNumber: 7,
    globalNumber: getGlobalAyahNumber(14, 7),
    arabic: 'وَإِذْ تَأَذَّنَ رَبُّكُمْ لَئِن شَكَرْتُمْ لَأَزِيدَنَّكُمْ ۖ وَلَئِن كَفَرْتُمْ إِنَّ عَذَابِى لَشَدِيدٌ',
    transliteration: "Wa idh ta'adh-dhana Rabbukum la'in shakartum la'azeedannakum wa la'in kafartum inna 'adhaabee lashadeed",
    translationEn: 'And [remember] when your Lord proclaimed, "If you are grateful, I will surely increase you [in favor]; but if you deny, indeed, My punishment is severe."',
    translationMs: 'Dan (ingatlah) tatkala Tuhan kamu memberitahu: "Demi sesungguhnya! Jika kamu bersyukur nescaya Aku akan tambahi nikmatKu kepada kamu."',
    theme: 'Shukr',
  },
  {
    surahNumber: 2,
    ayahNumber: 286,
    globalNumber: getGlobalAyahNumber(2, 286),
    arabic: 'لَا يُكَلِّفُ ٱللَّهُ نَفْسًا إِلَّا وُسْعَهَا',
    transliteration: "Laa yukalliful laahu nafsan illaa wus'ahaa",
    translationEn: 'Allah does not charge a soul except [with that within] its capacity.',
    translationMs: 'Allah tidak memberati seseorang melainkan apa yang terdaya olehnya.',
    theme: 'Sabr',
  },
];

export function getAyahOfTheDay(): CuratedAyah {
  const now = new Date();
  const start = new Date(now.getFullYear(), 0, 0);
  const diff = now.getTime() - start.getTime();
  const dayOfYear = Math.floor(diff / (1000 * 60 * 60 * 24));
  return CURATED_AYAHS_OF_THE_DAY[dayOfYear % CURATED_AYAHS_OF_THE_DAY.length];
}
