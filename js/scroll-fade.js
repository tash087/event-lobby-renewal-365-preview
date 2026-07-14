/**
 * スクロールフェードイン + リップル効果（リセット機能付き）
 * 画面外に出ると元に戻り、再入場で再度フェードイン演出
 * card__inner をフェード対象にする
 */

document.addEventListener('DOMContentLoaded', function () {

    console.log('scroll-fade.js 読み込み開始');

    // ========================================
    // 1. スクロールフェードイン（リセット機能付き）
    // ========================================
    // フェード対象要素（card__inner を追加）
    const fadeElements = [
        '.hero', '.section-title', '.card__inner',
        '.member-profile-card', '.server-status-card', '.news-card-item',
        '.message-quote-box', '.motto-hero-box', '.donation-card',
        '.method-card', '.concept-card', '.creator-card', '.thanks-item',
        '.card-grid', '.policy-grid', '.team-layout-grid'
    ];

    const elements = document.querySelectorAll(fadeElements.join(','));

    console.log(`フェード対象要素数: ${elements.length}`);

    // 初期状態を設定
    const setHiddenState = (el) => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(30px)';
        el.style.transition = 'opacity 1.5s ease, transform 1.2s ease';
    };

    const setVisibleState = (el) => {
        el.style.opacity = '1';
        el.style.transform = 'translateY(0)';
    };

    // 全要素を非表示状態に
    elements.forEach(el => {
        setHiddenState(el);
        // すでにフェードイン済みのフラグをリセット
        el.classList.remove('faded-in');
    });

    // Intersection Observer（リセット機能付き）
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                // 画面に入ったらフェードイン
                setVisibleState(entry.target);
                entry.target.classList.add('faded-in');
                console.log('フェードイン発動:', entry.target.className);
            } else {
                // 画面から出たらリセット（非表示に戻す）
                if (entry.target.classList.contains('faded-in')) {
                    setHiddenState(entry.target);
                    entry.target.classList.remove('faded-in');
                    console.log('フェードインリセット:', entry.target.className);
                }
            }
        });
    }, {
        threshold: 0.2,      // 20%見えたら発動
        rootMargin: '0px 0px 0px 0px'  // 画面端で発動
    });

    elements.forEach(el => {
        observer.observe(el);
    });

    // ========================================
    // 2. ヘッダースクロール縮小
    // ========================================
    const header = document.querySelector('header');
    if (header) {
        window.addEventListener('scroll', () => {
            if (window.scrollY > 50) {
                header.classList.add('scrolled');
            } else {
                header.classList.remove('scrolled');
            }
        });
    }

    // ========================================
    // 3. リップル効果（スマホでも動作）
    // ========================================
    const buttons = document.querySelectorAll(
        '.btn-nav, .btn-apply, .btn-outline, .refresh-status-btn, .btn-discord'
    );

    buttons.forEach(btn => {
        btn.addEventListener('click', function (e) {
            const rect = this.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;

            const ripple = document.createElement('span');
            ripple.classList.add('ripple');
            ripple.style.left = `${x}px`;
            ripple.style.top = `${y}px`;
            ripple.style.position = 'absolute';
            ripple.style.borderRadius = '50%';
            ripple.style.backgroundColor = 'rgba(255, 255, 255, 0.6)';
            ripple.style.width = '0';
            ripple.style.height = '0';
            ripple.style.transform = 'scale(0)';
            ripple.style.animation = 'rippleEffect 0.5s ease-out';
            ripple.style.pointerEvents = 'none';

            this.style.position = 'relative';
            this.style.overflow = 'hidden';
            this.appendChild(ripple);

            setTimeout(() => {
                ripple.remove();
            }, 500);
        });
    });

    // ========================================
    // 4. スマホ用ドロップダウン開閉（追加）
    // ========================================
    function initMobileDropdowns() {
        if (window.innerWidth > 768) return;

        const dropdowns = document.querySelectorAll('.dropdown');
        dropdowns.forEach(dropdown => {
            const link = dropdown.querySelector('> a');
            if (!link) return;

            // タップで開閉
            link.addEventListener('click', (e) => {
                e.preventDefault();
                // 他のドロップダウンを閉じる
                dropdowns.forEach(d => {
                    if (d !== dropdown) d.classList.remove('open');
                });
                dropdown.classList.toggle('open');
            });

            // ドロップダウン内のリンククリックで閉じる
            const content = dropdown.querySelector('.dropdown-content');
            if (content) {
                content.querySelectorAll('a').forEach(subLink => {
                    subLink.addEventListener('click', () => {
                        dropdown.classList.remove('open');
                    });
                });
            }
        });
    }

    initMobileDropdowns();

    // リサイズ時にドロップダウン再初期化
    let resizeTimer;
    window.addEventListener('resize', () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => {
            initMobileDropdowns();
        }, 250);
    });

    // ========================================
    // 5. アンカーリンク補正
    // ========================================
    if (window.location.hash) {
        setTimeout(function () {
            const target = document.querySelector(window.location.hash);
            if (target) {
                const headerHeight = document.querySelector('header')?.offsetHeight || 80;
                const targetPosition = target.getBoundingClientRect().top + window.scrollY - headerHeight - 20;
                window.scrollTo({ top: targetPosition, behavior: 'smooth' });
            }
        }, 500);
    }

    // リンククリック時の補正
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const targetId = this.getAttribute('href');
            if (targetId === '#') return;

            const target = document.querySelector(targetId);
            if (target) {
                e.preventDefault();
                const headerHeight = document.querySelector('header')?.offsetHeight || 80;
                const targetPosition = target.getBoundingClientRect().top + window.scrollY - headerHeight - 20;
                window.scrollTo({ top: targetPosition, behavior: 'smooth' });
                history.pushState(null, null, targetId);
            }
        });
    });

    console.log('演出スクリプト読み込み完了');
});

// リップルアニメーションのキーフレーム
const style = document.createElement('style');
style.textContent = `
    @keyframes rippleEffect {
        to {
            width: 200px;
            height: 200px;
            transform: scale(1);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);