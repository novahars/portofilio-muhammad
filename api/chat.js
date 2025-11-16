// --- 1. DATA CONTEXT (Sekarang aman di Backend) ---
const myProfileData = `
Anda adalah asisten AI untuk portofolio seorang Web & 3D Developer Lulusan SMK PPLG.

DATA PROJECT USER:
1. PROJECT PKL (Three.js, React.js):
   - Membuat website sekolah 3D interaktif menggunakan React Three Fiber.
   - Fitur: Kamera third-person, klik objek info, HDR texture, shadow & light control.

2. WEB DEVELOPMENT (PHP, MySQL):
   - Membuat sistem CRUD lengkap (Create, Read, Update, Delete).
   - Menggunakan OOP PHP (Class User, Produk, Transaksi).
   - Fitur: Login/Logout session, Relasi database kompleks, Dashboard admin.

3. FINAL PROJECT (Marketplace Sekolah):
   - Sistem jual beli antar jurusan.
   - Role: Superadmin, Admin Jurusan, Koperasi, Siswa.
   - Fitur: Approval produk guru, COD system, Cart session.

4. GAME DEVELOPMENT (From Scratch):
   - Membuat game tanpa engine.
   - Logika collision detection, physics, dan game loop manual di JS.

5. ANDROID UI/UX:
   - Desain aplikasi Gym dengan progress tracker.

Jawablah pertanyaan dengan ramah, santai, dan informatif dalam Bahasa Indonesia.
`;

// --- 2. Handler Fungsi Serverless (Contoh untuk Vercel/Netlify) ---
// Pastikan file ini ada di folder /api/chat.js
export default async function handler(req, res) {
    // 1. Hanya izinkan metode POST
    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Method Not Allowed' });
    }

    // 2. Ambil API Key Rahasia dari Environment Variables
    // (Bukan dari kode! Ini di-setting di Vercel/Netlify)
    const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

    if (!GEMINI_API_KEY) {
        return res.status(500).json({ error: 'API Key belum di-setting di server.' });
    }

    // 3. Ambil query dari frontend
    const { query } = req.body;

    if (!query) {
        return res.status(400).json({ error: 'Query tidak boleh kosong.' });
    }

    // 4. Siapkan payload untuk Google
    const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${GEMINI_API_KEY}`;
    
    const payload = {
        contents: [{
            parts: [{ text: myProfileData + `\n\nUser: "${query}"\nAI Answer:` }]
        }]
    };

    // 5. Panggil Google API dari Backend
    try {
        const response = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        if (!response.ok) {
            const errorData = await response.json();
            console.error('Error dari Google:', errorData);
            return res.status(500).json({ error: 'Gagal menghubungi Google AI.' });
        }

        const data = await response.json();
        const textResponse = data.candidates[0].content.parts[0].text;
        
        // 6. Kirim jawaban bersih ke Frontend
        return res.status(200).json({ text: textResponse });

    } catch (error) {
        console.error('Error internal server:', error);
        return res.status(500).json({ error: 'Server backend error.' });
    }
}