/**
 * 箱庭クラフト サーバーカウンター
 * 動的生成版 (v1.4) - 演出切り替えなし版
 */

(function() {
    // 基準日
    const DATES = {
        total: new Date(2025, 7, 30),   // 2025/08/30
        hakoniwa: new Date(2025, 11, 21) // 2025/12/21
    };

    // 演出パターン（ランダムで1つ選ぶ）
    const RANDOM_EFFECTS = [
        { emoji: '✨', message: '今日も楽しくクラフト！' },
        { emoji: '🏗️', message: '新しい建築に挑戦中！' },
        { emoji: '🤝', message: 'みんなで作る箱庭世界' },
        { emoji: '💎', message: '素敵な思い出を共有しよう' },
        { emoji: '🌟', message: 'あなたのアイデアが形に' },
        { emoji: '🎨', message: '創造する喜びを感じて' },
        { emoji: '🏡', message: '第二の家のようなサーバー' },
        { emoji: '⚡', message: '快適なプレイ環境を提供' },
        { emoji: '🎵', message: '素敵な時間をお過ごしください' },
        { emoji: '🌈', message: '毎日が新しい発見' },
        { emoji: '🍀', message: '幸運をあなたに' },
        { emoji: '⭐', message: 'あなたの参加をお待ちしてます' },
        { emoji: '🎪', message: '楽しく交流！' },
        { emoji: '🏆', message: 'ランクアップを目指そう' },
        { emoji: '💬', message: 'Discordで会話しよう' }
    ];

    let intervals = [];
    let currentDays = { total: 0, hakoniwa: 0 };
    let selectedEffect = null;  // 固定された演出
    
    // キャッシュ用（日付変更チェック）
    let lastDateKey = '';

    // 日数計算
    function calculateDays(startDate) {
        const now = new Date();
        const diff = Math.floor((now - startDate) / 86400000);
        return diff > 0 ? diff : 0;
    }

    // 日数が変わったかチェック
    function isDateChanged() {
        const now = new Date();
        const todayKey = `${now.getFullYear()}-${now.getMonth()}-${now.getDate()}`;
        if (lastDateKey !== todayKey) {
            lastDateKey = todayKey;
            return true;
        }
        return false;
    }

    // 日数を更新（必要な場合のみ）
    function updateDaysIfNeeded() {
        if (!isDateChanged()) return false;
        
        const newTotal = calculateDays(DATES.total);
        const newHako = calculateDays(DATES.hakoniwa);
        
        if (newTotal !== currentDays.total || newHako !== currentDays.hakoniwa) {
            currentDays.total = newTotal;
            currentDays.hakoniwa = newHako;
            return true;
        }
        return false;
    }

    // ランダムな演出を選ぶ（初期ロード時のみ）
    function selectRandomEffect() {
        const randomIndex = Math.floor(Math.random() * RANDOM_EFFECTS.length);
        return RANDOM_EFFECTS[randomIndex];
    }

    // 現在日時（秒単位）
    function getCurrentDateTime() {
        const now = new Date();
        const year = now.getFullYear();
        const month = now.getMonth() + 1;
        const day = now.getDate();
        const weekdays = ['日', '月', '火', '水', '木', '金', '土'];
        const weekday = weekdays[now.getDay()];
        const hours = now.getHours().toString().padStart(2, '0');
        const minutes = now.getMinutes().toString().padStart(2, '0');
        const seconds = now.getSeconds().toString().padStart(2, '0');
        return `${year}年${month}月${day}日 (${weekday}) ${hours}:${minutes}:${seconds}`;
    }

    // カウンターHTMLを生成
    function generateCounterHTML() {
        if (!selectedEffect) {
            selectedEffect = selectRandomEffect();
        }
        
        return `
            <div id="disp-hakoniwa" class="server-counter-box reborn-days">
                🏠 箱庭クラフト 始動から <span class="counter-highlight">${currentDays.hakoniwa}</span> 日目
                <br><small style="font-size:0.7rem; opacity:0.8;">✨ ${selectedEffect.message} ✨</small>
            </div>
            <div id="disp-total" class="server-counter-box">
                📜 サーバー開始通算 [tash鯖時代～] <span class="counter-highlight">${currentDays.total}</span> 日
                <br><small style="font-size:0.7rem; opacity:0.8;">${selectedEffect.emoji} ${selectedEffect.message}</small>
            </div>
            <div id="disp-datetime" class="server-counter-box" style="font-size:0.7rem; opacity:0.6;">
                📅 ${getCurrentDateTime()}
            </div>
        `;
    }

    // 日数更新が必要な場合のみ再描画
    function checkAndUpdateDays() {
        if (updateDaysIfNeeded()) {
            renderCounter();
        }
    }

    // カウンターを描画
    function renderCounter() {
        const container = document.getElementById('server-counter-container');
        if (!container) return;

        container.innerHTML = generateCounterHTML();

        // アニメーション用クラスを付与（記念日演出用）
        const hakoDiv = document.getElementById('disp-hakoniwa');
        const totalDiv = document.getElementById('disp-total');
        if (hakoDiv && totalDiv) {
            hakoDiv.classList.add('milestone-flash');
            totalDiv.classList.add('milestone-flash');
            setTimeout(() => {
                hakoDiv.classList.remove('milestone-flash');
                totalDiv.classList.remove('milestone-flash');
            }, 300);
        }
    }

    // 時刻更新のみ（秒単位）
    function updateDateTimeOnly() {
        const datetimeDiv = document.getElementById('disp-datetime');
        if (datetimeDiv) {
            datetimeDiv.innerHTML = `📅 ${getCurrentDateTime()}`;
        }
    }

    // 初期化
    function initCounter() {
        const container = document.getElementById('server-counter-container');
        if (!container) {
            setTimeout(initCounter, 500);
            return;
        }
        
        // 初期日数計算
        currentDays = {
            total: calculateDays(DATES.total),
            hakoniwa: calculateDays(DATES.hakoniwa)
        };
        lastDateKey = `${new Date().getFullYear()}-${new Date().getMonth()}-${new Date().getDate()}`;
        
        // ランダムな演出を選択（初期ロード時のみ、以降変更なし）
        selectedEffect = selectRandomEffect();
        
        // 初回描画
        renderCounter();
        
        // 時刻更新（1秒ごと）
        intervals.push(setInterval(updateDateTimeOnly, 1000));
        
        // 日数チェック（1時間ごと = 3600000ミリ秒）
        intervals.push(setInterval(checkAndUpdateDays, 3600000));
    }

    // クリーンアップ
    function cleanup() {
        intervals.forEach(interval => clearInterval(interval));
        intervals = [];
    }

    // DOM準備完了後に開始
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initCounter);
    } else {
        initCounter();
    }
    window.addEventListener('beforeunload', cleanup);
})();