import { analyzeContentQuality } from './src/utils/campaignValidator';

console.log('=== VERIFIKASI ANALISIS KUALITAS KONTEN SEO ===\n');

const testCases = [
    {
        name: 'Kasus 1: Konten Sangat Buruk',
        title: 'Bantu saya',
        description: 'Saya butuh uang.',
        category: 'Medis'
    },
    {
        name: 'Kasus 2: Konten Menengah',
        title: 'Pembangunan Masjid Al-Ikhlas di Desa Sukamaju',
        description: 'Kami ingin membangun kembali masjid yang sudah roboh. Mohon doa dan dukungannya dari para donatur semua agar masjid ini cepat selesai.',
        category: 'Pembangunan'
    },
    {
        name: 'Kasus 3: Konten Optimal',
        title: 'Bantu Operasi Jantung Dek Aisyah di RS Harapan Kita Jakarta',
        description: 'Aisyah (5 tahun) didiagnosis menderita penyakit jantung bawaan sejak lahir. Saat ini kondisinya kritis dan membutuhkan operasi segera di RS Harapan Kita. Biaya yang dibutuhkan sangat besar bagi keluarga kami yang bekerja sebagai buruh harian. Kami memohon bantuan para donatur untuk membantu biaya operasi jantung Aisyah agar ia bisa sekolah seperti teman-temannya yang lain.',
        category: 'Medis'
    }
];

testCases.forEach((tc, index) => {
    console.log(`${tc.name}:`);
    const result = analyzeContentQuality(tc.title, tc.description, tc.category);
    console.log(`- Skor: ${result.score}/100`);
    console.log(`- Analisis: ${JSON.stringify(result.analysis)}`);
    console.log(`- Tips:`);
    result.tips.forEach(tip => console.log(`  * ${tip}`));
    console.log('\n---\n');
});
