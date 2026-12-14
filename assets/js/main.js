/* 帮邻一刻官网交互 */
(function () {
  "use strict";

  var isWeChat = /MicroMessenger/i.test(navigator.userAgent);

  /* ---------- 移动端导航 ---------- */
  var navToggle = document.querySelector(".nav-toggle");
  var mainNav = document.getElementById("mainNav");

  if (navToggle && mainNav) {
    navToggle.addEventListener("click", function () {
      var open = mainNav.classList.toggle("is-open");
      navToggle.setAttribute("aria-expanded", open ? "true" : "false");
      navToggle.setAttribute("aria-label", open ? "关闭菜单" : "打开菜单");
    });

    mainNav.addEventListener("click", function (event) {
      if (event.target.tagName === "A") {
        mainNav.classList.remove("is-open");
        navToggle.setAttribute("aria-expanded", "false");
        navToggle.setAttribute("aria-label", "打开菜单");
      }
    });
  }

  /* ---------- 年份 ---------- */
  var yearEl = document.getElementById("year");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  /* ---------- 滚动入场 ---------- */
  var revealEls = Array.prototype.slice.call(document.querySelectorAll(".reveal"));

  if ("IntersectionObserver" in window && revealEls.length) {
    var revealObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
    );

    revealEls.forEach(function (el) {
      revealObserver.observe(el);
    });
  } else {
    revealEls.forEach(function (el) {
      el.classList.add("is-in");
    });
  }

  /* ---------- 返回顶部 ---------- */
  var toTop = document.querySelector(".to-top");
  if (toTop) {
    var onScroll = function () {
      toTop.classList.toggle("is-visible", window.scrollY > 640);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    toTop.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  /* ---------- 微信内下载提示 ---------- */
  function buildWeChatBanner() {
    var banner = document.createElement("div");
    banner.className = "wechat-banner";
    banner.setAttribute("role", "dialog");
    banner.setAttribute("aria-label", "微信内下载提示");
    banner.innerHTML =
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<circle cx="12" cy="12" r="9"/><path d="M12 8v5"/><circle cx="12" cy="16.5" r="0.6" fill="currentColor" stroke="none"/></svg>' +
      '<div><div>微信内无法直接下载 APK。请点击右上角 <strong>···</strong>，选择“在浏览器打开”后下载。</div>' +
      '<div class="banner-actions"><button type="button" data-copy-link>复制本页链接</button>' +
      '<button type="button" data-close-banner>我知道了</button></div></div>';

    document.body.appendChild(banner);

    banner.querySelector("[data-close-banner]").addEventListener("click", function () {
      banner.classList.remove("is-open");
    });

    banner.querySelector("[data-copy-link]").addEventListener("click", function (event) {
      var btn = event.currentTarget;
      var text = window.location.href;
      var done = function () {
        btn.textContent = "已复制";
        window.setTimeout(function () {
          btn.textContent = "复制本页链接";
        }, 1600);
      };

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done).catch(function () {
          window.prompt("请复制本页链接：", text);
        });
      } else {
        window.prompt("请复制本页链接：", text);
      }
    });

    return banner;
  }

  // 只有页面上确实存在下载链接时才提示；下载未开放时不会打扰用户
  var downloadLinks = document.querySelectorAll('a[download]');
  if (isWeChat && downloadLinks.length) {
    var banner = buildWeChatBanner();
    window.setTimeout(function () {
      banner.classList.add("is-open");
    }, 700);

    downloadLinks.forEach(function (link) {
      link.addEventListener("click", function (event) {
        event.preventDefault();
        banner.classList.add("is-open");
      });
    });
  }

  /* ---------- 法律页目录高亮 ---------- */
  var tocLinks = Array.prototype.slice.call(document.querySelectorAll(".legal-toc a[href^='#']"));
  if (tocLinks.length) {
    var targets = tocLinks
      .map(function (link) {
        var id = decodeURIComponent(link.getAttribute("href").slice(1));
        return document.getElementById(id);
      })
      .filter(Boolean);

    var setActive = function (id) {
      tocLinks.forEach(function (link) {
        var target = decodeURIComponent(link.getAttribute("href").slice(1));
        link.classList.toggle("is-active", target === id);
      });
    };

    if ("IntersectionObserver" in window && targets.length) {
      var currentId = targets[0].id;
      var spy = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              currentId = entry.target.id;
            }
          });
          setActive(currentId);
        },
        { rootMargin: "-18% 0px -65% 0px", threshold: 0 }
      );
      targets.forEach(function (target) {
        spy.observe(target);
      });
    }

    var printBtn = document.querySelector("[data-print]");
    if (printBtn) {
      printBtn.addEventListener("click", function () {
        window.print();
      });
    }
  }
})();
