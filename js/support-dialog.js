(function () {
  "use strict";

  var KOFI_URL = "https://ko-fi.com/thangldw";
  var PROMPT_DAY_KEY = "thangldw-support:last-prompt-day";
  var PROMPT_MUTED_KEY = "thangldw-support:prompt-muted";
  var UMAMI_SRC = "https://cloud.umami.is/script.js";
  var UMAMI_WEBSITE_ID = "5edb5825-85d4-4685-8b8c-2b8c32361d6c";
  var ownScript = document.currentScript || document.querySelector('script[src*="support-dialog.js"]');

  function storageGet(key) { try { return window.localStorage.getItem(key); } catch (error) { return null; } }
  function storageSet(key, value) { try { window.localStorage.setItem(key, value); } catch (error) { /* private mode */ } }
  function today() {
    var now = new Date();
    return now.getFullYear() + "-" + String(now.getMonth() + 1).padStart(2, "0") + "-" + String(now.getDate()).padStart(2, "0");
  }
  function project() {
    var segment = window.location.pathname.split("/")[1] || "";
    return window.location.hostname === "thangldw.github.io" ? (segment || "home") : window.location.hostname.split(".")[0];
  }

  // Events go to Umami only where the page already runs it, or where the embedding page opts in with
  // data-analytics="umami" (custom events only, no page views). Do Not Track, Global Privacy Control and the
  // page's own opt-out key (data-analytics-optout-key) switch it off.
  var pendingEvents = [];
  function analyticsAllowed() {
    if (navigator.doNotTrack === "1" || navigator.globalPrivacyControl) return false;
    var optOutKey = ownScript && ownScript.getAttribute("data-analytics-optout-key");
    return !(optOutKey && storageGet(optOutKey) === "off");
  }
  function loadUmami() {
    if (document.querySelector('script[src="' + UMAMI_SRC + '"]')) return;
    var tracker = document.createElement("script");
    tracker.defer = true;
    tracker.src = UMAMI_SRC;
    tracker.dataset.websiteId = UMAMI_WEBSITE_ID;
    tracker.dataset.autoTrack = "false";
    tracker.addEventListener("load", function () {
      var events = pendingEvents.splice(0);
      if (window.umami && typeof window.umami.track === "function") events.forEach(function (event) { window.umami.track(event[0], event[1]); });
    });
    document.head.appendChild(tracker);
  }
  function track(name, data) {
    if (!analyticsAllowed()) return;
    var payload = Object.assign({ project: project() }, data || {});
    if (window.umami && typeof window.umami.track === "function") { window.umami.track(name, payload); return; }
    if (!ownScript || ownScript.getAttribute("data-analytics") !== "umami") return;
    pendingEvents.push([name, payload]);
    loadUmami();
  }

  function dialogMarkup() {
    return '<dialog class="support-dialog" id="supportDialog" aria-labelledby="supportDialogTitle" aria-describedby="supportDialogIntro">' +
      '<div class="support-dialog-shell">' +
        '<button class="support-dialog-close" id="supportClose" type="button" aria-label="Close support options">&times;</button>' +
        '<header class="support-dialog-heading"><p class="support-dialog-kicker" id="supportKicker" hidden>Nice work!</p><h2 id="supportDialogTitle">Found this useful? Fuel my next build.</h2>' +
          '<p id="supportDialogIntro">Help cover AI credits and hosting so I can keep improving these free apps.</p></header>' +
        '<div class="support-options">' +
          '<section class="support-international" aria-label="International support options">' +
            '<article class="support-kofi">' +
              '<h3>Global</h3><figure><span class="support-qr-crop"><img src="/assets/support-kofi.png" width="820" height="820" alt="QR code to support Thang Luu on Ko-fi"></span></figure>' +
              '<a class="support-link support-kofi-link" href="' + KOFI_URL + '" target="_blank" rel="noopener noreferrer" data-support-channel="kofi">Support on Ko-fi</a>' +
            '</article>' +
          '</section>' +
          '<article class="support-option support-bank">' +
            '<h3>Vietnam</h3>' +
            '<figure><img src="/assets/support-shopeepay.jpg" width="1096" height="1096" alt="VietQR bank transfer QR for voluntary support"></figure>' +
            '<p class="support-bank-note">Scan with any Vietnamese banking app or ShopeePay.</p>' +
            '<a class="support-save-qr" href="/assets/support-shopeepay.jpg" download="thangldw-support-vietqr.jpg" data-support-channel="vn_qr_save">Save QR image</a>' +
          '</article>' +
        '</div>' +
        '<button class="support-mute" id="supportMute" type="button" hidden>Don’t remind me</button>' +
      '</div></dialog>';
  }

  // Portfolio pages (data-support="coffee" on the slot, styles in css/city.css): a cup without a label,
  // and one way to pay at a time, starting with the one that fits the page language.
  var CUP = '<svg class="support-icon" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M4 10h13v6a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM17 11.5h1.5a2.7 2.7 0 0 1 0 5.5H17"/><path class="steam" d="M8.5 7c-1.2-1.4 1.2-2.4 0-4M12.5 7c-1.2-1.4 1.2-2.4 0-4"/></svg>';
  var coffeeCopy = {
    en: { title: 'Treat me to a coffee', intro: 'Every app here is free. A coffee helps pay for AI and servers.', vietnam: 'Vietnam', global: 'Ko-fi', note: 'Support from anywhere through Ko-fi.', go: 'Open Ko-fi', thanks: 'Any amount helps. Thank you!' },
    vi: { title: 'Mời tôi ly cà phê', intro: 'Các ứng dụng ở đây đều miễn phí. Ly cà phê của bạn giúp tôi trả chi phí AI và máy chủ.', vietnam: 'Việt Nam', global: 'Quốc tế', note: 'Ủng hộ từ nước ngoài qua Ko-fi.', go: 'Mở Ko-fi', thanks: 'Bao nhiêu cũng quý. Cảm ơn bạn!' },
    ja: { title: 'コーヒーで応援する', intro: 'アプリはすべて無料です。コーヒー1杯分のご支援を、AIとサーバーの費用にあてます。', vietnam: 'ベトナム国内', global: 'Ko-fi', note: '海外からはKo-fiでご支援いただけます。', go: 'Ko-fiを開く', thanks: '金額はご自由にどうぞ。' },
    zh: { title: '请我喝杯咖啡', intro: '这里的应用全部免费。一杯咖啡能帮我分担 AI 和服务器费用。', vietnam: '越南', global: 'Ko-fi', note: '海外支持请使用 Ko-fi。', go: '打开 Ko-fi', thanks: '金额随意，谢谢你！' }
  };
  function coffeeMarkup() {
    return '<dialog class="support-dialog coffee" id="supportDialog" aria-labelledby="supportDialogTitle" aria-describedby="supportDialogIntro">' +
      '<button class="support-dialog-close" id="supportClose" type="button">&times;</button>' +
      '<p class="support-dialog-kicker" id="supportKicker" hidden></p><h2 id="supportDialogTitle"></h2><p id="supportDialogIntro"></p>' +
      '<div class="coffee-ways" role="group"><button type="button" data-way="vietnam"></button><button type="button" data-way="global"></button></div>' +
      '<section class="coffee-way" data-way="vietnam"><img src="/assets/support-shopeepay.jpg" width="1096" height="1096" alt=""><p></p>' +
        '<a class="coffee-go" href="/assets/support-shopeepay.jpg" download="thangldw-support-vietqr.jpg" data-support-channel="vn_qr_save"></a></section>' +
      '<section class="coffee-way" data-way="global"><span class="support-qr-crop"><img src="/assets/support-kofi.png" width="820" height="820" alt=""></span><p></p>' +
        '<a class="coffee-go" href="' + KOFI_URL + '" target="_blank" rel="noopener noreferrer" data-support-channel="kofi"></a></section>' +
      '<p class="coffee-thanks"></p><button class="support-mute" id="supportMute" type="button" hidden></button></dialog>';
  }
  function showWay(dialog, way) {
    dialog.querySelectorAll('.coffee-ways button').forEach(function (button) { button.setAttribute('aria-pressed', String(button.dataset.way === way)); });
    dialog.querySelectorAll('.coffee-way').forEach(function (section) { section.hidden = section.dataset.way !== way; });
  }
  function syncCoffee(dialog, triggers, language, shared) {
    var copy = coffeeCopy[language] || coffeeCopy.en;
    triggers.forEach(function (trigger) {
      var text = trigger.querySelector('span');
      if (text) text.textContent = copy.title;
      trigger.setAttribute('aria-label', copy.title);
      trigger.title = copy.title;
    });
    if (!dialog) return;
    var set = function (selector, text) { dialog.querySelector(selector).textContent = text; };
    dialog.lang = coffeeCopy[language] ? document.documentElement.lang : 'en';
    set('#supportDialogTitle', copy.title);
    set('#supportDialogIntro', copy.intro);
    set('#supportKicker', shared.kicker);
    set('#supportMute', shared.mute);
    set('.coffee-thanks', copy.thanks);
    dialog.querySelector('#supportClose').setAttribute('aria-label', shared.close);
    dialog.querySelector('.coffee-ways').setAttribute('aria-label', copy.title);
    [['vietnam', shared.shopee, shared.bankNote, shared.saveQr], ['global', shared.kofi, copy.note, copy.go]].forEach(function (row) {
      var section = 'section[data-way=' + row[0] + '] ';
      set('.coffee-ways [data-way=' + row[0] + ']', copy[row[0]]);
      dialog.querySelector(section + 'img').alt = row[1];
      set(section + 'p', row[2]);
      set(section + '.coffee-go', row[3]);
    });
    showWay(dialog, language === 'vi' ? 'vietnam' : 'global');
  }

  function initializeSupport() {
    var customTriggers = document.body.hasAttribute("data-support-shared") ? Array.from(document.querySelectorAll("[data-support-open]")) : [];
    if (document.getElementById("supportDialog") || document.querySelector(".support-work") || (document.querySelector("[data-support-open]") && !customTriggers.length)) return;

    var slot = document.getElementById('supportSlot');
    // Coffee style: a header slot asks with data-support="coffee", a page with its own buttons with data-support-shared="coffee".
    var coffee = customTriggers.length ? document.body.getAttribute('data-support-shared') === 'coffee' : Boolean(slot && slot.getAttribute('data-support') === 'coffee');
    var trigger = document.createElement("button");
    trigger.type = "button";
    trigger.className = "support-floating-trigger";
    trigger.setAttribute("aria-haspopup", "dialog");
    trigger.setAttribute("aria-controls", "supportDialog");
    trigger.innerHTML = coffee ? CUP : '<span>Fuel my next build</span>';
    if (coffee) trigger.classList.add('support-coffee');

    var supportCopy = {
      en: {
        trigger: 'Fuel my next build', title: 'Found this useful? Fuel my next build.',
        intro: 'Help cover AI credits and hosting so I can keep improving these free apps.',
        close: 'Close support options', global: 'Global', vietnam: 'Vietnam',
        international: 'International support options', kofi: 'QR code to support Thang Luu on Ko-fi',
        shopee: 'VietQR bank transfer QR for voluntary support', kofiLink: 'Support on Ko-fi', saveQr: 'Save QR image',
        bankNote: 'Scan with any Vietnamese banking app or ShopeePay.',
        kicker: 'Nice work!', mute: 'Don’t remind me'
      },
      vi: {
        trigger: 'Tiếp sức cho dự án mới', title: 'Bạn thấy hữu ích? Tiếp sức cho dự án mới.',
        intro: 'Góp phần trang trải chi phí AI và hosting để tôi tiếp tục cải thiện các ứng dụng miễn phí này.',
        close: 'Đóng hộp hỗ trợ', global: 'Quốc tế', vietnam: 'Việt Nam',
        international: 'Các cách hỗ trợ quốc tế', kofi: 'Mã QR ủng hộ Thang Luu qua Ko-fi',
        shopee: 'Mã VietQR chuyển khoản để ủng hộ tự nguyện', kofiLink: 'Ủng hộ qua Ko-fi', saveQr: 'Lưu ảnh QR',
        bankNote: 'Quét bằng app ngân hàng bất kỳ hoặc ShopeePay.',
        kicker: 'Làm tốt lắm!', mute: 'Không nhắc lại'
      },
      ja: {
        trigger: '次の開発を応援する', title: '役に立ちましたか？次の開発を応援する。',
        intro: '無料アプリの改善を続けるため、AIの利用料やサーバー費用へのご支援をお願いします。',
        close: '支援方法を閉じる', global: '海外から', vietnam: 'ベトナム国内',
        international: '海外からの支援方法', kofi: 'Ko-fiでThang Luuを支援するQRコード',
        shopee: '任意の支援用VietQR（銀行振込）コード', kofiLink: 'Ko-fiで応援する', saveQr: 'QR画像を保存',
        bankNote: 'ベトナムの銀行アプリまたはShopeePayで読み取れます。',
        kicker: 'お疲れさまでした！', mute: '今後表示しない'
      },
      zh: {
        trigger: '支持我的下一个项目', title: '觉得有用？支持我的下一个项目。',
        intro: '帮助分担 AI 和服务器费用，让我能继续改进这些免费应用。',
        close: '关闭支持选项', global: '国际', vietnam: '越南',
        international: '国际支持方式', kofi: '通过 Ko-fi 支持 Thang Luu 的二维码',
        shopee: '用于自愿支持的 VietQR 转账二维码', kofiLink: '在 Ko-fi 上支持', saveQr: '保存二维码图片',
        bankNote: '可用任意越南银行 App 或 ShopeePay 扫码。',
        kicker: '做得好！', mute: '不再提醒'
      }
    };
    function syncSupportLanguage() {
      var language = document.documentElement.lang.toLowerCase().split('-')[0];
      var copy = supportCopy[language] || supportCopy.en;
      var buttons = customTriggers.length ? customTriggers : [trigger];
      if (coffee) { syncCoffee(dialog, buttons, language, copy); return; }
      buttons.forEach(function (button) {
        var text = button.querySelector('span');
        if (text) text.textContent = copy.trigger;
        else button.textContent = copy.trigger;
        button.setAttribute('aria-label', copy.trigger);
      });
      if (!dialog) return;
      dialog.lang = supportCopy[language] ? document.documentElement.lang : 'en';
      dialog.querySelector('#supportDialogTitle').textContent = copy.title;
      dialog.querySelector('#supportDialogIntro').textContent = copy.intro;
      dialog.querySelector('#supportKicker').textContent = copy.kicker;
      dialog.querySelector('#supportMute').textContent = copy.mute;
      closeButton.setAttribute('aria-label', copy.close);
      dialog.querySelector('.support-international').setAttribute('aria-label', copy.international);
      dialog.querySelector('.support-kofi h3').textContent = copy.global;
      dialog.querySelector('.support-bank h3').textContent = copy.vietnam;
      dialog.querySelector('.support-kofi img').alt = copy.kofi;
      dialog.querySelector('.support-bank img').alt = copy.shopee;
      dialog.querySelector('.support-kofi-link').textContent = copy.kofiLink;
      dialog.querySelector('.support-save-qr').textContent = copy.saveQr;
      dialog.querySelector('.support-bank-note').textContent = copy.bankNote;
    }
    new MutationObserver(syncSupportLanguage).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });

    document.body.insertAdjacentHTML("beforeend", coffee ? coffeeMarkup() : dialogMarkup());
    if (customTriggers.length) {
      customTriggers.forEach(function (button) { button.setAttribute("aria-haspopup", "dialog"); button.setAttribute("aria-controls", "supportDialog"); });
    } else if (slot) {
      trigger.classList.add('support-inline-trigger');
      slot.appendChild(trigger);
      var hostSelector = slot.getAttribute('data-support-host');
      if (hostSelector) {
        function placeSupport() {
          var host = document.querySelector(hostSelector);
          slot.hidden = !host;
          if (host && slot.parentElement !== host) {
            if (slot.getAttribute('data-support-position') === 'start') host.insertBefore(slot, host.firstChild);
            else host.appendChild(slot);
          }
        }
        placeSupport();
        new MutationObserver(placeSupport).observe(document.body, { childList: true, subtree: true });
      }

    } else {
      document.body.appendChild(trigger);
    }

    // One trigger everywhere. With a #supportSlot it sits in the header (or sidebar) at full
    // size; on phones it becomes a compact icon button fixed to the corner. Pages without a
    // slot keep the legacy floating button.
    if (!customTriggers.length && slot && typeof window.matchMedia === "function") {
      var narrow = window.matchMedia("(max-width: 720px)");
      var heart = '<svg class="support-icon" viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true" focusable="false"><path d="M12 21s-7.5-4.6-9.6-9.2C.9 8.3 2.8 4.5 6.4 4.5c2 0 3.5 1 4.3 2.4.2.3.6.3.8 0 .8-1.4 2.3-2.4 4.3-2.4 3.6 0 5.5 3.8 4 7.3C19.5 16.4 12 21 12 21z"/></svg>';
      var placeTrigger = function () {
        var compact = narrow.matches;
        trigger.classList.toggle("support-inline-trigger", !compact);
        trigger.classList.toggle("support-compact-trigger", compact);
        var icon = trigger.querySelector(".support-icon");
        if (coffee) { /* the cup is always there */ }
        else if (compact && !icon) trigger.insertAdjacentHTML("afterbegin", heart);
        else if (!compact && icon) icon.remove();
        var home = compact ? document.body : slot;
        if (trigger.parentElement !== home) home.appendChild(trigger);
      };
      placeTrigger();
      narrow.addEventListener("change", placeTrigger);
    }

    var dialog = document.getElementById("supportDialog");
    var closeButton = document.getElementById("supportClose");
    var muteButton = document.getElementById("supportMute");
    var kicker = document.getElementById("supportKicker");
    var openSource = "button";
    var openContext = "";
    syncSupportLanguage();
    if (!dialog || typeof dialog.showModal !== "function") return;

    function openSupport(source, context) {
      if (dialog.open) return;
      openSource = source || "button";
      openContext = context || "";
      var fromPrompt = openSource === "prompt";
      kicker.hidden = !fromPrompt;
      muteButton.hidden = !fromPrompt;
      syncSupportLanguage();
      dialog.showModal();
      document.body.classList.add('support-dialog-open');
      track("support_open", { source: openSource, context: openContext });
    }

    // Apps call this after a moment of value (a finished exam, a won game, an exported report).
    // It opens the dialog at most once per calendar day and never after "Don't remind me".
    function promptSupport(context, options) {
      var delay = options && typeof options.delay === "number" ? options.delay : 1200;
      if (storageGet(PROMPT_MUTED_KEY) === "1" || storageGet(PROMPT_DAY_KEY) === today()) return false;
      window.setTimeout(function () {
        if (dialog.open || document.visibilityState !== "visible" || document.querySelector("dialog[open]")) return;
        if (storageGet(PROMPT_MUTED_KEY) === "1" || storageGet(PROMPT_DAY_KEY) === today()) return;
        storageSet(PROMPT_DAY_KEY, today());
        openSupport("prompt", String(context || ""));
      }, delay);
      return true;
    }

    (customTriggers.length ? customTriggers : [trigger]).forEach(function (button) {
      button.addEventListener("click", function () {
        openSupport("button");
      });
    });
    dialog.addEventListener("click", function (event) {
      var channel = event.target instanceof Element && event.target.closest("[data-support-channel]");
      if (channel) track("support_click", { channel: channel.getAttribute("data-support-channel"), source: openSource, context: openContext });
    });
    muteButton.addEventListener("click", function () {
      storageSet(PROMPT_MUTED_KEY, "1");
      track("support_prompt_mute", { context: openContext });
      dialog.close();
    });
    if (window.location.hash === "#support") {
      openSupport("link");
    }
    dialog.querySelectorAll('.coffee-ways button').forEach(function (button) {
      button.addEventListener('click', function () { showWay(dialog, button.dataset.way); });
    });
    closeButton.addEventListener("click", function () {
      dialog.close();
    });
    dialog.addEventListener("click", function (event) {
      if (event.target === dialog) dialog.close();
    });
    dialog.addEventListener("close", function () {
      document.body.classList.remove("support-dialog-open");
    });

    window.thangSupport = { open: function () { openSupport("api"); }, prompt: promptSupport };
  }

  if (document.body) initializeSupport();
  else document.addEventListener("DOMContentLoaded", initializeSupport);
})();
