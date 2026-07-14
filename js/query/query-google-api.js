// =========================================
// クエリパラメータ取得・保存API
// Google Apps Script連携版（ID/内容区別）
// IPアドレス対応版
// =========================================

// ★ ここにデプロイ後の新しいURLを入れてください ★
const GAS_API_URL = 'https://script.google.com/macros/s/AKfycbyi3O_4EufhH6SG4Ni4aStGM6jei4QskvW3LIvBBrSw0kgn03JBNSoaT5mH6Wn-_usV/exec';

// IPアドレス取得関数（複数の方法を試行）
async function getClientIP() {
    // 方法1: ipify.org（最も信頼性が高い）
    try {
        const response = await fetch('https://api.ipify.org?format=json');
        const data = await response.json();
        return data.ip;
    } catch (e) {
        console.log('ipify.org failed, trying next method...');
    }

    // 方法2: ipapi.co（追加情報も取得可能）
    try {
        const response = await fetch('https://ipapi.co/json/');
        const data = await response.json();
        return data.ip;
    } catch (e) {
        console.log('ipapi.co failed, trying next method...');
    }

    // 方法3: ip-api.com
    try {
        const response = await fetch('https://ip-api.com/json/');
        const data = await response.json();
        if (data.status === 'success') {
            return data.query;
        }
    } catch (e) {
        console.log('ip-api.com failed');
    }

    // WebRTCでローカルIPを取得（フォールバック、ローカルIPのみ）
    return new Promise((resolve) => {
        try {
            const pc = new RTCPeerConnection({ iceServers: [] });
            pc.createDataChannel('');
            pc.createOffer().then(offer => pc.setLocalDescription(offer));
            pc.onicecandidate = (event) => {
                if (event.candidate) {
                    const ipMatch = /([0-9]{1,3}\.){3}[0-9]{1,3}/.exec(event.candidate.candidate);
                    if (ipMatch) {
                        pc.close();
                        resolve(ipMatch[0] + ' (local)');
                    }
                }
            };
            setTimeout(() => {
                pc.close();
                resolve('unavailable');
            }, 2000);
        } catch (e) {
            resolve('unavailable');
        }
    });
}

// より詳細なIP情報を取得（国、地域など）
async function getDetailedIPInfo() {
    try {
        const response = await fetch('https://ipapi.co/json/');
        const data = await response.json();
        return {
            ip: data.ip,
            country: data.country_name,
            country_code: data.country_code,
            region: data.region,
            city: data.city,
            zip: data.postal,
            latitude: data.latitude,
            longitude: data.longitude,
            timezone: data.timezone,
            isp: data.org
        };
    } catch (e) {
        return { ip: await getClientIP(), error: '詳細情報取得失敗' };
    }
}

// 基本機能：パラメータを取得
function getQueryParam(param) {
    const urlParams = new URLSearchParams(window.location.search);
    return urlParams.get(param);
}

function getAllQueryParams() {
    return Object.fromEntries(new URLSearchParams(window.location.search));
}

// クエリを1つにまとめて1回で保存（IP付き）に修正
async function saveQueryParams() {
    const params = getAllQueryParams();
    const paramKeys = Object.keys(params);
    
    if (paramKeys.length === 0) {
        console.log('保存するクエリパラメータがありません');
        return;
    }

    // IPアドレスを取得
    console.log('IPアドレスを取得中...');
    const ipInfo = await getDetailedIPInfo();
    console.log(`IP情報: ${ipInfo.ip} (${ipInfo.country || 'unknown'})`);

    const pagePath = window.location.pathname;
    const userAgent = navigator.userAgent;
    const referrer = document.referrer;
    const fullQuery = window.location.search;

    // 【修正点】ループを廃止し、すべてのキーと値を「 / 」で結合して1つにまとめる
    const combinedId = Object.keys(params).join(' / ');       // 例: "utm_source / utm_medium"
    const combinedContent = Object.values(params).join(' / '); // 例: "docs-site / docs"

    const postData = {
        id: combinedId,           // まとめたパラメータ名
        content: combinedContent, // まとめた値
        page: pagePath,
        userAgent: userAgent,
        referrer: referrer,
        fullQuery: fullQuery,
        timestamp: new Date().toISOString(),
        // IP情報
        ip: ipInfo.ip,
        ip_country: ipInfo.country || '',
        ip_country_code: ipInfo.country_code || '',
        ip_region: ipInfo.region || '',
        ip_city: ipInfo.city || '',
        ip_latitude: ipInfo.latitude || '',
        ip_longitude: ipInfo.longitude || '',
        ip_isp: ipInfo.isp || ''
    };
    
    try {
        // 【修正点】ループの外側で1回だけ送信する
        await fetch(GAS_API_URL, {
            method: 'POST',
            mode: 'no-cors',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(postData)
        });
        console.log(`✅ 保存成功: ID=${combinedId}, 内容=${combinedContent}, IP=${ipInfo.ip}`);
    } catch (err) {
        console.error(`❌ 保存エラー:`, err);
    }
}

// 保存されたデータを取得
async function loadSavedQueries(limit = 50) {
    try {
        const response = await fetch(`${GAS_API_URL}?method=GET`);
        const result = await response.json();
        
        if (result.success && result.data) {
            return result.data.slice(0, limit);
        }
        return [];
    } catch (error) {
        console.error('データ取得エラー:', error);
        return [];
    }
}

// IPアドレスのみを取得（軽量版）
async function getSimpleIP() {
    return await getClientIP();
}

// ページ読み込み時に自動実行
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        saveQueryParams();
    });
} else {
    saveQueryParams();
}

// 外部公開（他のスクリプトから呼び出せるように）
window.QueryAPI = {
    save: saveQueryParams,
    load: loadSavedQueries,
    getParam: getQueryParam,
    getAllParams: getAllQueryParams,
    getIP: getSimpleIP,
    getDetailedIP: getDetailedIPInfo
};