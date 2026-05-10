(() => {
  const HP_THRESHOLD_PERCENT = 45;
  const CHECK_EVERY_MS = 500;
  const EAT_COOLDOWN_MS = 1200;

  if (window.__melvorAutoFoodInterval) {
    clearInterval(window.__melvorAutoFoodInterval);
  }

  document.getElementById("melvor-auto-food-panel")?.remove();

  let lastEatAt = 0;

  const panel = document.createElement("div");
  panel.id = "melvor-auto-food-panel";
  panel.style.position = "fixed";
  panel.style.top = "20px";
  panel.style.right = "20px";
  panel.style.zIndex = "999999";
  panel.style.background = "#111";
  panel.style.color = "#fff";
  panel.style.padding = "12px 16px";
  panel.style.border = "3px solid #00ff88";
  panel.style.borderRadius = "10px";
  panel.style.fontSize = "15px";
  panel.style.fontWeight = "bold";
  panel.style.fontFamily = "Arial, sans-serif";
  panel.style.lineHeight = "1.5";
  panel.style.boxShadow = "0 0 15px rgba(0,0,0,0.6)";
  panel.style.cursor = "pointer";
  panel.innerHTML = "🍗 Auto Food lancé...";
  panel.title = "Clique pour arrêter l'auto food";

  document.body.appendChild(panel);

  function getPlayer() {
    return (
      window.game?.combat?.player ||
      window.combat?.player ||
      window.player ||
      null
    );
  }

  function getHP() {
    const player = getPlayer();

    if (!player) return null;

    const current =
      player.hitpoints ??
      player.hp ??
      player.currentHitpoints ??
      player._hitpoints ??
      null;

    const max =
      player.maxHitpoints ??
      player.maxHP ??
      player.stats?.maxHitpoints ??
      player.stats?.hitpoints ??
      null;

    if (typeof current !== "number" || typeof max !== "number" || max <= 0) {
      return null;
    }

    return {
      current,
      max,
      percent: (current / max) * 100,
    };
  }

  function tryEatWithGameAPI() {
    const player = getPlayer();

    if (!player) return false;

    const candidates = [
      () => player.eatFood?.(),
      () => player.consumeFood?.(),
      () => player.eat?.(),
      () => window.game?.combat?.player?.eatFood?.(),
      () => window.game?.combat?.player?.consumeFood?.(),
    ];

    for (const fn of candidates) {
      try {
        const result = fn();
        if (result !== undefined) return true;
      } catch (e) {
        // On essaie la méthode suivante
      }
    }

    return false;
  }

  function tryEatWithDOMClick() {
    const selectors = [
      "#combat-player-food button",
      "#combat-player-food-container button",
      ".combat-food button",
      "[data-action='eat-food']",
      "[data-action='eatFood']",
      "button[onclick*='eatFood']",
      "button[onclick*='eat']"
    ];

    for (const selector of selectors) {
      const btn = document.querySelector(selector);
      if (btn) {
        btn.click();
        return true;
      }
    }

    return false;
  }

  function eatFood() {
    const now = Date.now();

    if (now - lastEatAt < EAT_COOLDOWN_MS) {
      return false;
    }

    lastEatAt = now;

    if (tryEatWithGameAPI()) return true;
    if (tryEatWithDOMClick()) return true;

    return false;
  }

  function update() {
    const hp = getHP();

    if (!hp) {
      panel.style.borderColor = "#ffaa00";
      panel.style.background = "#2b1a00";
      panel.innerHTML =
        "⚠️ Auto Food actif<br>PV non trouvés<br>Essaie d'être en combat";
      return;
    }

    const hpText = `${Math.floor(hp.current)} / ${Math.floor(hp.max)} (${hp.percent.toFixed(0)}%)`;

    if (hp.percent <= HP_THRESHOLD_PERCENT) {
      const eaten = eatFood();

      panel.style.borderColor = "#ff3333";
      panel.style.background = "#3a0000";
      panel.innerHTML =
        `🚨 Auto Food actif<br>` +
        `PV : ${hpText}<br>` +
        `Seuil : ${HP_THRESHOLD_PERCENT}%<br>` +
        `Action : ${eaten ? "bouffe utilisée" : "bouton nourriture introuvable"}`;

      return;
    }

    panel.style.borderColor = "#00ff88";
    panel.style.background = "#111";
    panel.innerHTML =
      `🍗 Auto Food actif<br>` +
      `PV : ${hpText}<br>` +
      `Mange sous : ${HP_THRESHOLD_PERCENT}%<br>` +
      `<span style="font-size:12px;">Clique pour arrêter</span>`;
  }

  panel.addEventListener("click", () => {
    clearInterval(window.__melvorAutoFoodInterval);
    window.__melvorAutoFoodInterval = null;
    panel.remove();
    alert("Auto Food arrêté.");
  });

  update();

  window.__melvorAutoFoodInterval = setInterval(update, CHECK_EVERY_MS);

  alert(`Auto Food lancé : mange sous ${HP_THRESHOLD_PERCENT}% PV.`);
})();