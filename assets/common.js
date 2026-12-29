(function () {
  const STORAGE_KEY = "fire-safety-classroom-progress-v1";
  const GAME_NAMES = {
    hazards: "家庭消防隐患排查员",
    escape: "消防逃生大挑战",
    report119: "119 模拟报警",
    quiz: "消防知识快问快答",
  };

  function readProgress() {
    try {
      const value = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
      return value && typeof value === "object" ? value : {};
    } catch (error) {
      return {};
    }
  }

  function writeProgress(progress) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch (error) {
      // 本地文件禁用存储时，页面仍可正常使用，只是不跨页面记忆进度。
    }
  }

  function completeGame(id, details) {
    const progress = readProgress();
    progress[id] = {
      completed: true,
      completedAt: new Date().toISOString(),
      ...details,
    };
    writeProgress(progress);
    document.dispatchEvent(
      new CustomEvent("fire-progress-updated", { detail: progress }),
    );
    return progress;
  }

  function resetProgress() {
    writeProgress({});
    document.dispatchEvent(
      new CustomEvent("fire-progress-updated", { detail: {} }),
    );
  }

  function escapeHtml(value) {
    return String(value)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");
  }

  let toastTimer;
  function toast(message) {
    let element = document.querySelector(".toast");
    if (!element) {
      element = document.createElement("div");
      element.className = "toast";
      element.setAttribute("role", "status");
      document.body.appendChild(element);
    }
    element.textContent = message;
    element.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => element.classList.remove("show"), 2200);
  }

  function confetti() {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const colors = ["#f05a36", "#ffb82e", "#087e73", "#2f6fa8", "#fff1c9"];
    for (let index = 0; index < 42; index += 1) {
      const piece = document.createElement("i");
      piece.className = "confetti";
      piece.style.left = `${Math.random() * 100}vw`;
      piece.style.background = colors[index % colors.length];
      piece.style.animationDelay = `${Math.random() * 0.35}s`;
      piece.style.animationDuration = `${1.45 + Math.random() * 0.8}s`;
      piece.style.setProperty("--drift", `${-80 + Math.random() * 160}px`);
      document.body.appendChild(piece);
      setTimeout(() => piece.remove(), 2600);
    }
  }

  function setupPageChrome() {
    const current = document.body.dataset.page;
    document.querySelectorAll("[data-nav]").forEach((link) => {
      if (link.dataset.nav === current) {
        link.setAttribute("aria-current", "page");
      }
    });

    document.querySelectorAll("[data-fullscreen]").forEach((button) => {
      button.addEventListener("click", async () => {
        try {
          if (!document.fullscreenElement) {
            await document.documentElement.requestFullscreen();
            button.setAttribute("aria-label", "退出全屏");
            button.title = "退出全屏";
          } else {
            await document.exitFullscreen();
            button.setAttribute("aria-label", "进入全屏");
            button.title = "进入全屏";
          }
        } catch (error) {
          toast("当前浏览器不支持全屏，可按 F11");
        }
      });
    });
  }

  window.FireClassroom = {
    STORAGE_KEY,
    GAME_NAMES,
    readProgress,
    writeProgress,
    completeGame,
    resetProgress,
    escapeHtml,
    toast,
    confetti,
  };

  document.addEventListener("DOMContentLoaded", setupPageChrome);
})();
