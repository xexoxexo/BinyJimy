"use client";

import { ChangeEvent, useState } from "react";

type Classification = {
  category: string;
  wasteType: string;
  recyclable: boolean;
  action: string;
  explanation: string;
  estimatedValue?: string;
  reuseIdeas?: string[];
  circularImpact?: string;
};

export default function ClassificationPage() {
  const [imageDataUrl, setImageDataUrl] = useState("");
  const [result, setResult] = useState<Classification | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function handleImageChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    setError("");
    setResult(null);

    if (!file.type.startsWith("image/")) {
      setImageDataUrl("");
      setError("Pilih file gambar seperti JPG, PNG, atau WEBP.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setImageDataUrl("");
      setError("Ukuran gambar maksimal 5 MB.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => setImageDataUrl(String(reader.result));
    reader.onerror = () => setError("Foto tidak dapat dibaca. Coba pilih ulang.");
    reader.readAsDataURL(file);
  }

  async function classifyImage() {
    if (!imageDataUrl) {
      setError("Pilih foto sampah terlebih dahulu.");
      return;
    }

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const response = await fetch("/api/classify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imageDataUrl }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Klasifikasi gagal. Silakan coba lagi.");
      }

      setResult(data.classification as Classification);
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "Terjadi kesalahan saat menghubungi layanan klasifikasi.",
      );
    } finally {
      setLoading(false);
    }
  }

  function reset() {
    setImageDataUrl("");
    setResult(null);
    setError("");
  }

  return (
    <main className="classify-page">
      <header className="classify-header">
        <a className="classify-brand" href="/">
          <span className="classify-brand-mark">b</span>
          I&apos;m ur <strong>Biny</strong>
        </a>
        <a className="classify-back" href="/">← Kembali ke beranda</a>
      </header>

      <section className="classify-card">
        <div className="classify-icon" aria-hidden="true">♻️</div>
        <p className="classify-eyebrow">TEMAN PILAH SAMPAHMU</p>

        {!result ? (
          <>
            <h1>Yuk, kenali sampahmu!</h1>
            <p className="classify-description">
              Unggah foto sampah yang jelas. Biny akan membantu mengenali
              kategorinya dan memberi saran pemilahan.
            </p>

            <label className="classify-upload">
              {imageDataUrl ? (
                <img
                  className="classify-preview"
                  src={imageDataUrl}
                  alt="Pratinjau foto sampah"
                />
              ) : (
                <>
                  <span className="classify-upload-symbol">↑</span>
                  <strong>Pilih foto sampah</strong>
                  <small>JPG, PNG, atau WEBP · Maksimal 5 MB</small>
                </>
              )}
              <input
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                hidden
              />
            </label>

            {error && <p className="classify-error" role="alert">{error}</p>}

            <button
              className="classify-submit"
              onClick={classifyImage}
              disabled={!imageDataUrl || loading}
            >
              {loading ? (
                <>
                  <span className="classify-spinner" />
                  Biny sedang mengenali...
                </>
              ) : (
                <>Klasifikasikan foto <span>→</span></>
              )}
            </button>

            <p className="classify-note">
              Foto dikirim ke layanan AI untuk dianalisis. Jangan unggah gambar
              yang berisi informasi pribadi.
            </p>
          </>
        ) : (
          <>
            <h1>Hasil klasifikasi</h1>
            <p className="classify-description">
              Berikut hasil pengenalan AI dari foto yang kamu kirim.
            </p>

            <div className="classify-result">
              <img
                className="classify-result-image"
                src={imageDataUrl}
                alt="Foto sampah yang telah diklasifikasikan"
              />

              <div className="classify-result-details">
                <span className="classify-category">{result.wasteType}</span>
                <h2>{result.category}</h2>
                <p>{result.explanation}</p>

                {result.estimatedValue && (
                  <div className="classify-tip" style={{background: '#eef8f0'}}>
                    <strong>💰 Estimasi Nilai Ekonomi</strong>
                    <span>Rp {result.estimatedValue} per kg (Bank Sampah / Pengepul)</span>
                  </div>
                )}

                {result.reuseIdeas && result.reuseIdeas.length > 0 && (
                  <div className="classify-tip" style={{background: '#f9f5ee'}}>
                    <strong>💡 Potensi Upcycling / Reuse</strong>
                    <span>{result.reuseIdeas.join(" • ")}</span>
                  </div>
                )}

                {result.circularImpact && (
                  <div className="classify-tip" style={{background: '#edf6fc'}}>
                    <strong>🌍 Dampak Ekonomi Sirkular</strong>
                    <span>{result.circularImpact}</span>
                  </div>
                )}

                <div className="classify-tip">
                  <strong>♻ Saran pemilahan dari Biny</strong>
                  <span>{result.action}</span>
                </div>

                <p className="classify-recyclable">
                  {result.recyclable
                    ? "✓ Berpotensi untuk didaur ulang"
                    : "Periksa panduan pemilahan setempat"}
                </p>
              </div>
            </div>

            <button className="classify-submit" onClick={reset}>
              Pilah sampah lainnya <span>↻</span>
            </button>
          </>
        )}
      </section>

      <footer className="classify-footer">
        Hasil AI dapat keliru. Gunakan panduan pemilahan setempat sebagai
        rujukan.
      </footer>
    </main>
  );
}