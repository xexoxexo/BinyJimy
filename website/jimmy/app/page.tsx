"use client";

import { ChangeEvent, useEffect, useRef, useState } from "react";

type Screen = "home" | "setup" | "scan" | "result";
type WasteMode = "single" | "mixed";

const mascot =
  "https://raw.githubusercontent.com/xexoxexo/mobileapp-Klasifikasi-Sampah-menggunakan-metode-AI-ML/capstoneproject/assets/images/biny_mascot_new.svg";

export default function Home() {
  const [screen, setScreen] = useState<Screen>("home");
  const [mode, setMode] = useState<WasteMode>("single");
  const [image, setImage] = useState<string | null>(null);
  const [classification, setClassification] = useState<{
    category: string;
    wasteType: string;
    recyclable: boolean;
    action: string;
    explanation: string;
    estimatedValue?: string;
    reuseIdeas?: string[];
    circularImpact?: string;
  } | null>(null);
  const [loading, setLoading] = useState(false);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [cameraError, setCameraError] = useState("");
  const videoRef = useRef<HTMLVideoElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

useEffect(() => {
  const video = videoRef.current;
  if (!video || !stream) return;

  let active = true;
  if (video.srcObject !== stream) {
    video.srcObject = stream;
  }

  video.play().catch((err: unknown) => {
    if (!active) return;
    if (err instanceof DOMException && err.name === "AbortError") {
      return;
    }
    console.error("Gagal memutar stream kamera:", err);
  });

  return () => {
    active = false;
    video.pause();
  };
}, [stream]);

  function stopCamera() {
    stream?.getTracks().forEach((track) => track.stop());
    setStream(null);
  }

  function startOver() {
    stopCamera();
    setImage(null);
    setClassification(null);
    setCameraError("");
    setScreen("home");
  }

  async function enableCamera() {
    setCameraError("");
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError("Browser ini belum mendukung kamera. Silakan unggah foto sampah.");
      return;
    }
    try {
      const cameraStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
        audio: false,
      });
      setStream(cameraStream);
    } catch {
      setCameraError("Kamera tidak dapat diakses. Periksa izin browser atau unggah foto.");
    }
  }

  function chooseFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setCameraError("Pilih file gambar seperti JPG, PNG, atau WEBP.");
      return;
    }
    setCameraError("");
    stopCamera();
    setImage(URL.createObjectURL(file));
  }

  function capturePhoto() {
    const video = videoRef.current;
    if (!video || !video.videoWidth) return;
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext("2d")?.drawImage(video, 0, 0);
    setImage(canvas.toDataURL("image/jpeg", 0.9));
    stopCamera();
  }

  async function showResult() {
    if (!image) {
      setCameraError("Ambil foto atau unggah gambar terlebih dahulu.");
      return;
    }
    
    setLoading(true);
    setCameraError("");
    
    try {
      const response = await fetch("/api/classify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imageDataUrl: image }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Gagal mengenali sampah.");
      }

      setClassification(data.classification);
      stopCamera();
      setScreen("result");
    } catch (err) {
      setCameraError(err instanceof Error ? err.message : "Terjadi kesalahan koneksi.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="site-shell">
      <header className="topbar">
        <button className="brand" onClick={startOver} aria-label="Kembali ke beranda">
          <span className="brand-mark">b</span>
          <span>I&apos;m ur <strong>Biny</strong></span>
        </button>
        <nav className="top-links" aria-label="Navigasi utama">
          <a href="#cara-kerja">Cara kerja</a>
          <a href="#jelajah">Jelajah</a>
        </nav>
        <button className="top-cta" onClick={() => setScreen("setup")}>Mulai memilah <span>↗</span></button>
      </header>

      {screen === "home" && (
        <>
          <section className="hero">
            <div className="hero-copy">
              <div className="eyebrow"><span className="status-dot" /> TEMAN BARU UNTUK BUMI KITA</div>
              <h1>Pilah sampah,<br />mulai dari <span>hal kecil.</span></h1>
              <p className="hero-description">Kenalan dengan sampah di sekitarmu. Biny siap bantu kamu memilah dengan lebih mudah, seru, dan penuh arti.</p>
              <div className="hero-actions">
                <button className="primary-button" onClick={() => setScreen("setup")}>Mulai sekarang <span>→</span></button>
                <a className="text-link" href="#cara-kerja"><span className="play-icon">▶</span> Lihat cara kerja</a>
              </div>
              <div className="social-proof"><div className="avatar-stack"><i>🌱</i><i>♻️</i><i>🌍</i></div><span>Langkah kecil, dampak yang berarti</span></div>
            </div>
            <div className="hero-art" aria-label="Maskot Biny">
              <div className="orbit orbit-one" /><div className="orbit orbit-two" />
              <span className="float-tag tag-leaf">✳ Pilah dengan bijak</span>
              <span className="float-tag tag-recycle">♻ Bumi lebih baik</span>
              <div className="mascot-halo"><img src={mascot} alt="Biny, teman pilah sampah" /></div>
              <div className="mascot-caption"><span className="caption-dot" /> Hai, aku Jimmy!</div>
            </div>
            <div className="hero-deco deco-left">✳</div><div className="hero-deco deco-right">✦</div>
          </section>

          <section className="value-strip" id="manfaat">
            <div><span className="value-icon mint">✦</span><p><strong>Kenali sampahmu</strong><small>Belajar jenis dan kategorinya</small></p></div>
            <div><span className="value-icon peach">↗</span><p><strong>Pilah lebih tepat</strong><small>Langkah mudah untuk semua</small></p></div>
            <div><span className="value-icon lilac">♡</span><p><strong>Jaga bumi bersama</strong><small>Setiap aksi punya arti</small></p></div>
          </section>

          <section className="how-section" id="cara-kerja">
  <div className="section-heading">
    <span className="eyebrow">MUDAH BANGET, KAN?</span>
    <h2>Empat langkah jadi <span>lebih peduli.</span></h2>
  </div>

  <div className="steps-grid">
    <article className="step-card">
      <span className="step-number">01</span>
      <div className="step-emoji">📸</div>
      <h4>Foto sampahmu</h4>
      <p>Ambil atau unggah foto sampah yang ingin kamu kenali.</p>
    </article>

    <article className="step-card">
      <span className="step-number">02</span>
      <div className="step-emoji">📤</div>
      <h4>Kirim fotonya</h4>
      <p>Kirim gambar agar dapat dianalisis oleh sistem klasifikasi AI.</p>
    </article>

    <article className="step-card">
      <span className="step-number">03</span>
      <div className="step-emoji">✨</div>
      <h4>Tunggu analisis AI</h4>
      <p>Jimmy sedang mengenali kategori sampah dari foto yang kamu kirim.</p>
    </article>

    <article className="step-card">
      <span className="step-number">04</span>
      <div className="step-emoji">🌱</div>
      <h4>Lihat hasil dan pilah</h4>
      <p>Ikuti saran pemilahan dan lakukan aksi kecil untuk membantu bumi.</p>
    </article>
  </div>

  <div className="steps-action">
    <a className="primary-button" href="/klasifikasi">
      Mulai klasifikasi <span>→</span>
    </a>
  </div>
</section>
        </>
      )}

      {screen !== "home" && (
        <section className="app-stage">
          <div className="app-panel">
            <div className="app-topline"><button className="back-button" onClick={() => { stopCamera(); setScreen(screen === "result" ? "scan" : screen === "scan" ? "setup" : "home"); }}>← Kembali</button><span className="step-indicator">{screen === "setup" ? "LANGKAH 01 / 03" : screen === "scan" ? "LANGKAH 02 / 03" : "HASIL PEMILAHAN"}</span></div>
                {screen === "setup" && (
              <div className="setup-content">
                <div className="app-mascot"><img src={mascot} alt="Biny" /></div>
                <span className="eyebrow">YUK, KITA MULAI!</span>
                <h2>Sampah seperti apa<br />yang mau kamu pilah?</h2>
                <p className="panel-description">Pilih mode yang paling sesuai. Kamu bisa mulai dari satu benda atau beberapa sekaligus.</p>
                <div className="mode-options">
                  <button className={`mode-card ${mode === "single" ? "selected" : ""}`} onClick={() => setMode("single")}><span className="mode-icon single-icon">◉</span><span className="mode-text"><strong>Satu sampah</strong><small>Kenali satu benda dulu</small></span><span className="radio-mark" /></button>
                  <button className={`mode-card ${mode === "mixed" ? "selected" : ""}`} onClick={() => setMode("mixed")}><span className="mode-icon mixed-icon">▦</span><span className="mode-text"><strong>Campuran</strong><small>Pilah beberapa benda</small></span><span className="radio-mark" /></button>
                </div>
                <button className="primary-button wide-button" onClick={() => { setImage(null); setScreen("scan"); }}>Lanjutkan <span>→</span></button>
                <p className="privacy-note">♧ Foto hanya digunakan untuk pengalaman demo ini.</p>
              </div>
            )}
            {screen === "scan" && (
              <div className="scan-content">
                <span className="eyebrow">{mode === "single" ? "MODE SATU SAMPAH" : "MODE SAMPAH CAMPURAN"}</span>
                <h2>Arahkan kamera<br />ke sampahmu.</h2>
                <p className="panel-description">Pastikan objek terlihat jelas dan berada di area foto.</p>
                <div className={`camera-frame ${image ? "has-image" : ""}`}>
                  {image ? <img className="preview-image" src={image} alt="Pratinjau sampah yang dipilih" /> : stream ? <video ref={videoRef} autoPlay muted playsInline /> : <div className="camera-placeholder"><span className="camera-symbol">⌾</span><strong>Foto sampahmu di sini</strong><small>Gunakan kamera atau unggah gambar</small></div>}
                  {!image && <span className="corner corner-tl" />}{!image && <span className="corner corner-tr" />}{!image && <span className="corner corner-bl" />}{!image && <span className="corner corner-br" />}
                </div>
                {cameraError && <p className="error-message" role="alert">{cameraError}</p>}
                <div className="scan-actions">
                  {!stream && !image && <button className="secondary-button" onClick={() => void enableCamera()}>⌾ Buka kamera</button>}
                  {stream && <button className="secondary-button" onClick={capturePhoto}>◉ Ambil foto</button>}
                  {!image && <button className="secondary-button upload-button" onClick={() => fileRef.current?.click()}>↑ Unggah foto</button>}
                  {image && (
                    <>
                      <button className="secondary-button" onClick={() => { setImage(null); setClassification(null); setCameraError(""); }} disabled={loading}>
                        ↻ Ganti foto
                      </button>
                      <button className="primary-button" onClick={showResult} disabled={loading}>
                        {loading ? "Mengenali..." : "Kenali sampah →"}
                      </button>
                    </>
                  )}
                </div>
                <input ref={fileRef} type="file" accept="image/*" className="visually-hidden" onChange={chooseFile} />
                <p className="privacy-note">klasifikasi menggunakan AI.</p>
              </div>
            )}
            {screen === "result" && classification && (
              <div className="result-content">
                <div className="result-check">✓</div><span className="eyebrow">HASIL ANALISIS AI</span>
                <h2>{classification.category}</h2>
                <p className="panel-description">{classification.explanation}</p>
                <div className="result-card">
                  <div className="result-photo">{image && <img src={image} alt="Foto sampah" />}</div>
                  <div className="result-info">
                    <span className="result-label">KATEGORI</span>
                    <h3>{classification.wasteType}</h3>
                    <span className="confidence">
                      {classification.recyclable ? "♻ Berpotensi didaur ulang" : "⚠ Periksa panduan lokal"}
                    </span>
                    {classification.estimatedValue && (
                      <div style={{fontSize: '10px', marginTop: '5px'}}>💰 Est. Nilai: Rp {classification.estimatedValue} /kg</div>
                    )}
                  </div>
                </div>
                {classification.reuseIdeas && classification.reuseIdeas.length > 0 && (
                  <div className="tip-card" style={{marginTop: '10px'}}>
                    <span>💡</span>
                    <p><strong>Ide Reuse:</strong><br />{classification.reuseIdeas.join(", ")}</p>
                  </div>
                )}
                <div className="tip-card">
                  <span>🌱</span>
                  <p><strong>Dampak Sirkular:</strong><br />{classification.circularImpact}</p>
                </div>
                <div className="tip-card">
                  <span>🛠</span>
                  <p><strong>Saran dari Jimmy</strong><br />{classification.action}</p>
                </div>
                <button className="primary-button wide-button" onClick={startOver}>Selesai <span>✓</span></button>
                <button className="text-button" onClick={() => { setImage(null); setClassification(null); setScreen("setup"); }}>Pilah sampah lainnya</button>
              </div>
            )}
          </div>
          <p className="stage-note">I&apos;m ur Jimmy <span>·</span> langkah kecil untuk bumi yang lebih baik</p>
        </section>
      )}
      <footer className="global-nav">
        <a href="/">Beranda</a>
        <a href="#jelajah">Jelajah</a>
        <button className="scan-trigger" onClick={() => setScreen("scan")}>Scan AI</button>
        <a href="#aktivitas">Aktivitas</a>
        <a href="#profil">Profil</a>
      </footer>
    </main>
  );
}