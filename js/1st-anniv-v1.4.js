// ========================================
// 1. スクロールプログレスバー
// ========================================
(function initProgressBar() {
    const progressBar = document.getElementById('progressBar');
    if (!progressBar) return;

    function updateProgress() {
        const scrollTop = window.scrollY;
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const progress = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
        progressBar.style.width = progress + '%';
    }

    let ticking = false;
    window.addEventListener('scroll', () => {
        if (!ticking) {
            window.requestAnimationFrame(() => {
                updateProgress();
                ticking = false;
            });
            ticking = true;
        }
    });

    window.addEventListener('resize', updateProgress);
    updateProgress();
})();


// ========================================
// 2. パーティクル生成（復活・強化版）
// ========================================
(function createParticles() {
    const container = document.getElementById('particleContainer');
    if (!container) return;

    const isMobile = window.innerWidth <= 768 ||
                     ('ontouchstart' in window) ||
                     (navigator.maxTouchPoints > 0) ||
                     /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);

    const config = isMobile ? {
        count: 35,
        sizeMin: 2,
        sizeMax: 5,
        durationMin: 15,
        durationMax: 30,
        opacityMin: 0.05,
        opacityMax: 0.4,
        types: ['gold', 'gold-bright', 'orange', 'white', 'star', 'anniversary']
    } : {
        count: 70,
        sizeMin: 2,
        sizeMax: 8,
        durationMin: 15,
        durationMax: 30,
        opacityMin: 0.05,
        opacityMax: 0.5,
        types: ['gold', 'gold-bright', 'orange', 'white', 'star', 'anniversary']
    };

    let created = 0;
    const totalCount = config.count;

    function createParticle() {
        const particle = document.createElement('div');
        const type = config.types[Math.floor(Math.random() * config.types.length)];
        particle.className = `particle ${type}`;

        const size = config.sizeMin + Math.random() * (config.sizeMax - config.sizeMin);
        particle.style.width = size + 'px';
        particle.style.height = size + 'px';

        const left = Math.random() * 100;
        const startY = -10 + Math.random() * 120;
        particle.style.left = left + '%';
        particle.style.transform = `translateY(${startY}vh)`;
        particle.style.opacity = config.opacityMin + Math.random() * (config.opacityMax - config.opacityMin);

        const duration = config.durationMin + Math.random() * (config.durationMax - config.durationMin);
        const delay = Math.random() * 20;
        particle.style.animation = `particleFloat ${duration}s linear ${delay}s infinite`;
        particle.style.willChange = 'transform, opacity';
        particle.style.backfaceVisibility = 'hidden';
        particle.style.webkitBackfaceVisibility = 'hidden';

        container.appendChild(particle);
    }

    function createBatch() {
        const end = Math.min(created + (isMobile ? 4 : 15), totalCount);
        for (let i = created; i < end; i++) {
            createParticle();
        }
        created = end;
        if (created < totalCount) {
            setTimeout(createBatch, isMobile ? 60 : 20);
        }
    }

    if (document.readyState === 'complete') {
        setTimeout(createBatch, 50);
    } else {
        window.addEventListener('load', () => setTimeout(createBatch, 50));
    }

    // 位置リセット（固まり防止）
    const resetInterval = isMobile ? 30000 : 60000;
    setInterval(() => {
        const activeParticles = container.querySelectorAll('.particle');
        if (activeParticles.length === 0) return;
        activeParticles.forEach((p, index) => {
            const newLeft = Math.random() * 100;
            const newStartY = -10 + Math.random() * 120;
            p.style.left = newLeft + '%';
            p.style.transform = `translateY(${newStartY}vh)`;
            if (index % 10 === 0) {
                p.style.animation = 'none';
                void p.offsetHeight;
                const duration = config.durationMin + Math.random() * (config.durationMax - config.durationMin);
                const delay = Math.random() * 20;
                p.style.animation = `particleFloat ${duration}s linear ${delay}s infinite`;
            }
        });
    }, resetInterval);
})();


// ========================================
// 3. 日数カウント（カウントアップアニメーション付き）
// ========================================
(function updateDays() {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    const startDate = new Date(2025, 11, 21);
    const anniversaryDate = new Date(2026, 11, 21);

    const diff = Math.floor((today - startDate) / 86400000);
    const diffToAnniversary = Math.floor((anniversaryDate - today) / 86400000);

    const daysElement = document.getElementById('daysCount');
    const daysToAnniversaryElement = document.getElementById('daysToAnniversary');

    // カウントアップアニメーション
    function animateCountUp(element, target, duration = 1800) {
        if (!element) return;

        const startTime = performance.now();
        const isToday = target === '🎉 TODAY!';

        if (isToday) {
            element.textContent = '🎉 TODAY!';
            return;
        }

        const endValue = target;

        function update(currentTime) {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            const current = Math.floor(eased * endValue);
            element.textContent = current;

            if (progress < 1) {
                requestAnimationFrame(update);
            } else {
                element.textContent = endValue;
            }
        }

        requestAnimationFrame(update);
    }

    if (daysElement) {
        const target = diff > 0 ? diff : 0;
        animateCountUp(daysElement, target, 1800);
    }

    if (daysToAnniversaryElement) {
        if (diffToAnniversary <= 0) {
            daysToAnniversaryElement.textContent = '🎉 TODAY!';
        } else {
            animateCountUp(daysToAnniversaryElement, diffToAnniversary, 1800);
        }
    }
})();


// ========================================
// 4. フェードインアニメーション（リピート対応・速度調整版）
// ========================================
(function initFadeAnimations() {
    if (!('IntersectionObserver' in window)) return;

    // ★ セクション全体の監視設定 ★
    const sectionObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
            } else {
                entry.target.classList.remove('visible');
            }
        });
    }, { 
        // threshold: 要素が画面内にどれだけ入ったら発動するか（0.0〜1.0）
        // 0.0 = 1pxでも入ったら発動 / 0.5 = 半分見えたら発動 / 1.0 = 完全に見えたら発動
        // 数値が小さい = 早く発動 / 数値が大きい = 遅く発動
        threshold: 0.10,  // 10%見えたら発動（0.1=10% / 0.3=30% / 0.5=50%）
        
        // rootMargin: 画面の見切れ部分を拡張（px）
        // 正の値 = 画面外でも発動（早くなる） / 負の値 = 画面内に入ってから発動（遅くなる）
        // 例: '50px' = 画面外50px手前で発動 / '-50px' = 画面内50px入ってから発動
        rootMargin: '0px 0px 0px 0px'  // マージンなし（標準）
        // rootMargin: '0px 0px -50px 0px' → 下から50px手前で発動（遅くなる）
        // rootMargin: '50px 0px 50px 0px' → 上下50px手前で発動（早くなる）
    });

    document.querySelectorAll('.fade-section').forEach(el => {
        sectionObserver.observe(el);
    });

    // ★ カード類の監視設定（スタッガード + リピート対応）★
    const cardObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                // data-delay で指定された遅延時間（ミリ秒）だけ待ってから表示
                const delay = parseInt(entry.target.dataset.delay) || 0;
                setTimeout(() => {
                    entry.target.classList.add('visible');
                }, delay);
            } else {
                // 画面外に出たらクラスを削除（リピート対応）
                entry.target.classList.remove('visible');
                const originalDelay = parseInt(entry.target.dataset.originalDelay) || 0;
                entry.target.dataset.delay = originalDelay;
            }
        });
    }, { 
        threshold: 0.25,  // 25%見えたら発動（0.1=10% / 0.5=50%）
        // 数値が小さい = 早く発動 / 数値が大きい = 遅く発動
        
        rootMargin: '0px 0px 0px 0px'  // マージンなし（標準）
        // rootMargin: '0px 0px 0px 0px' → マージンなし（標準）
        // rootMargin: '0px 0px -50px 0px' → さらに遅らせる（50px手前）
        // rootMargin: '50px 0px 50px 0px' → 早める（上下50px手前）
    });

    // ★ カードごとの遅延時間（スタッガード効果）★
    // 数値を変えると、カードが表示される間隔が変わる
    document.querySelectorAll('.fade-card, .fade-item, .rule-card, .judge-card, .timeline-event').forEach((el, index) => {
        // index * 120 : 各カードに 120ms ずつ遅延を追加
        // index * 80  → 速い（80ms間隔） / index * 120 → 標準 / index * 200 → ゆっくり（200ms間隔）
        // 600 : 最大遅延時間（ミリ秒） - これ以上遅延しない
        // 400 → 最大400ms / 600 → 最大600ms / 1000 → 最大1000ms（1秒）
        const delay = Math.min(index * 120, 600);  // 例: index=0→0ms, index=1→120ms, index=5→600ms
        el.dataset.delay = delay;
        el.dataset.originalDelay = delay;
        cardObserver.observe(el);
    });
})();


// ========================================
// 5. マウス/タッチ追従
// ========================================
document.querySelectorAll('.rule-card, .days-item').forEach(el => {
    el.addEventListener('mousemove', (e) => {
        const rect = el.getBoundingClientRect();
        const x = ((e.clientX - rect.left) / rect.width) * 100;
        const y = ((e.clientY - rect.top) / rect.height) * 100;
        el.style.setProperty('--mouse-x', x + '%');
        el.style.setProperty('--mouse-y', y + '%');
    });

    el.addEventListener('touchmove', (e) => {
        const touch = e.touches[0];
        if (!touch) return;
        const rect = el.getBoundingClientRect();
        const x = ((touch.clientX - rect.left) / rect.width) * 100;
        const y = ((touch.clientY - rect.top) / rect.height) * 100;
        el.style.setProperty('--mouse-x', x + '%');
        el.style.setProperty('--mouse-y', y + '%');
    }, { passive: true });

    el.addEventListener('touchend', () => {
        el.style.setProperty('--mouse-x', '50%');
        el.style.setProperty('--mouse-y', '50%');
    });
});


// ========================================
// 6. バッジのフェードイン
// ========================================
(function showBadge() {
    const badge = document.getElementById('heroBadge');
    if (!badge) return;

    const show = () => badge.classList.add('visible');

    if (document.readyState === 'complete') {
        setTimeout(show, 300);
    } else {
        window.addEventListener('load', () => setTimeout(show, 300));
    }
})();


// ========================================
// 7. グラデーションボーダー最適化
// ========================================
(function optimizeBorderAnimation() {
    if (!('IntersectionObserver' in window)) return;

    const borderElements = document.querySelectorAll('.gradient-border, .gradient-border-item, .anniversary-stamp');

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            entry.target.style.animationPlayState = entry.isIntersecting ? 'running' : 'paused';
        });
    }, { threshold: 0.1 });

    borderElements.forEach(el => {
        el.style.animationPlayState = 'running';
        observer.observe(el);
    });
})();


// ========================================
// 8. 金のリングのパララックス連動
// ========================================
(function initRingParallax() {
    const rings = document.querySelectorAll('.gold-ring');
    if (rings.length === 0) return;

    let ticking = false;
    window.addEventListener('scroll', () => {
        if (!ticking) {
            window.requestAnimationFrame(() => {
                const scrollY = window.scrollY;
                rings.forEach((ring, index) => {
                    const speed = 0.02 + (index + 1) * 0.015;
                    const translateY = scrollY * speed;
                    ring.style.transform = `translateY(${translateY}px) rotate(${scrollY * 0.01}deg)`;
                });
                ticking = false;
            });
            ticking = true;
        }
    });
})();


// ========================================
// 9. パララックス効果
// ========================================
(function initParallax() {
    const isMobile = window.innerWidth <= 768 ||
                     ('ontouchstart' in window) ||
                     (navigator.maxTouchPoints > 0) ||
                     /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);

    if (isMobile) {
        document.querySelectorAll('.parallax-bg, .parallax-content, .event-section').forEach(el => {
            el.style.transform = 'none';
        });
        return;
    }

    const elements = document.querySelectorAll('[data-speed]');
    const bgContainer = document.querySelector('.hero-bg-glow');

    function updateParallax() {
        const windowHeight = window.innerHeight;

        elements.forEach(el => {
            const speed = parseFloat(el.dataset.speed) || 0.5;
            const rect = el.getBoundingClientRect();
            const centerY = rect.top + rect.height / 2;
            const viewportCenter = windowHeight / 2;
            const offset = (centerY - viewportCenter) / windowHeight;

            if (rect.top < windowHeight + 100 && rect.bottom > -100) {
                const translateY = offset * speed * 60;
                el.style.transform = `translateY(${translateY}px)`;
            }
        });

        if (bgContainer) {
            const translateY = window.scrollY * 0.05;
            bgContainer.style.transform = `translateY(${translateY}px)`;
        }
    }

    let ticking = false;
    window.addEventListener('scroll', () => {
        if (!ticking) {
            window.requestAnimationFrame(() => {
                updateParallax();
                ticking = false;
            });
            ticking = true;
        }
    });

    let resizeTimer;
    window.addEventListener('resize', () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(updateParallax, 100);
    });

    setTimeout(updateParallax, 100);
})();