export interface ContentQualityResult {
    score: number;
    tips: string[];
    analysis: {
        titleLength: number;
        descriptionLength: number;
        keywordDensity: number;
    };
}

export const analyzeContentQuality = (
    title: string,
    description: string,
    categoryName?: string
): ContentQualityResult => {
    const tips: string[] = [];
    let score = 100;

    // 1. Analisis Panjang Judul (Optimal: 50-70 karakter)
    const titleLen = title.length;
    if (titleLen < 20) {
        score -= 20;
        tips.push("Judul terlalu pendek. Gunakan minimal 20 karakter agar lebih informatif.");
    } else if (titleLen < 50) {
        score -= 5;
        tips.push("Judul bisa ditingkatkan hingga 50-70 karakter untuk SEO yang lebih optimal.");
    } else if (titleLen > 70) {
        score -= 10;
        tips.push("Judul terlalu panjang (lebih dari 70 karakter). Beberapa bagian mungkin terpotong di hasil pencarian.");
    }

    // 2. Analisis Panjang Deskripsi (Optimal: > 600 karakter untuk detail yang baik)
    const descLen = description.length;
    if (descLen < 300) {
        score -= 30;
        tips.push("Deskripsi terlalu singkat. Berikan lebih banyak detail (minimal 300-600 karakter) untuk meyakinkan donatur.");
    } else if (descLen < 600) {
        score -= 10;
        tips.push("Deskripsi sudah cukup baik, tapi menambahkan cerita personal atau rincian penggunaan dana bisa meningkatkan kepercayaan.");
    }

    // 3. Kepadatan Kata Kunci (Apakah kata kunci di judul muncul di deskripsi)
    const titleWords = title.toLowerCase().split(/\s+/).filter(w => w.length > 3);
    const descLower = description.toLowerCase();
    let matches = 0;

    titleWords.forEach(word => {
        if (descLower.includes(word)) matches++;
    });

    const keywordDensity = titleWords.length > 0 ? (matches / titleWords.length) * 100 : 0;
    if (keywordDensity < 50) {
        score -= 15;
        tips.push("Gunakan beberapa kata kunci dari judul di dalam paragraf pertama deskripsi Anda.");
    }

    // 4. Tips Berdasarkan Kategori
    if (categoryName) {
        const cat = categoryName.toLowerCase();
        if (cat.includes("medis") || cat.includes("kesehatan")) {
            tips.push("Tips: Unggah foto dokumen medis atau rujukan rumah sakit untuk meningkatkan kepercayaan (pastikan data sensitif ditutupi).");
        } else if (cat.includes("pendidikan")) {
            tips.push("Tips: Ceritakan dampak pendidikan ini bagi masa depan penerima manfaat.");
        } else if (cat.includes("bencana")) {
            tips.push("Tips: Berikan rincian kebutuhan mendesak di lokasi bencana.");
        }
    }

    // 5. Minimal tips jika skor sudah sempurna
    if (score === 100 && tips.length === 0) {
        tips.push("Konten Anda terlihat sangat baik! Pastikan untuk menyertakan foto yang berkualitas tinggi.");
    }

    return {
        score: Math.max(0, score),
        tips,
        analysis: {
            titleLength: titleLen,
            descriptionLength: descLen,
            keywordDensity: Math.round(keywordDensity)
        }
    };
};
