'use client';

export default function Hero({ handleLinkHover }: { handleLinkHover: (t: boolean) => void }) {
  return (
    <section className="hero">
      <div className="hero-bg"></div>
      <div className="blob blob-1"></div>
      <div className="blob blob-2"></div>
      <div className="blob blob-3"></div>

      <div className="hero-text fade-up">
        <div className="hero-tag"><span>✨</span> صنع بحب واهتمام</div>
        <h1 className="hero-title">
          قطع رزن <em>فريدة</em><br />تحكي قصتك
        </h1>
        <p className="hero-sub">
          كل قطعة من Hoor Resin Art هي تحفة يدوية مصنوعة بعناية فائقة.
          من المجوهرات إلى الإكسسوارات — نصمم اللي بتحلم بيه 💕
        </p>
        <div className="hero-btns">
          <a href="#featured" className="btn-primary" onMouseEnter={() => handleLinkHover(true)} onMouseLeave={() => handleLinkHover(false)}>تسوق الآن ✦</a>
          <a href="#custom" className="btn-secondary" onMouseEnter={() => handleLinkHover(true)} onMouseLeave={() => handleLinkHover(false)}>طلب خاص</a>
        </div>
      </div>

      <div className="hero-visual">
        <div className="hero-showcase">
          <div className="showcase-main">
            <div className="showcase-inner">
              <img src="logo.png" alt="Logo" width='auto' height='auto' />
              <p>Hoor Resin Art</p>
            </div>
          </div>
          <div className="float-card card-1">
            <div className="label">⭐ التقييم</div>
            <div className="value">4.9 / 5</div>
            <div className="sub">+200 عميل سعيد</div>
          </div>
          <div className="float-card card-2">
            <div className="label">🎨 مخصص 100%</div>
            <div className="value">يدوي الصنع</div>
            <div className="sub">كل قطعة فريدة</div>
          </div>
          <div className="hero-dots">
            <span></span><span></span><span></span>
          </div>
        </div>
      </div>
    </section>
  );
}
