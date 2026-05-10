(() => {
  const CHECK_EVERY_MS = 5000;

  if (window.__melvorDashboardInterval) {
    clearInterval(window.__melvorDashboardInterval);
  }

  document.getElementById("melvor-helper-dashboard")?.remove();

  const panel = document.createElement("div");
  panel.id = "melvor-helper-dashboard";
  panel.style.position = "fixed";
  panel.style.top = "20px";
  panel.style.right = "20px";
  panel.style.zIndex = "999999";
  panel.style.background = "#111";
  panel.style.color = "#fff";
  panel.style.padding = "14px 18px";
  panel.style.border = "3px solid #00ff88";
  panel.style.borderRadius = "10px";
  panel.style.fontSize = "15px";
  panel.style.fontWeight = "bold";
  panel.style.boxShadow = "0 0 15px rgba(0,0,0,0.6)";
  panel.style.fontFamily = "Arial, sans-serif";
  panel.style.lineHeight = "1.5";
  panel.innerHTML = "Melvor Helper lancé...";
  document.body.appendChild(panel);

  function getGemGlovesCharges() {
    const el = document.querySelector(
      `item-charge-display[data-item-id="melvorD:Gem_Gloves"]`
    );

    if (!el) return null;

    const text = el.innerText || el.textContent || "";
    const match = text.match(/([\d\s\u00A0 ]+)\s*charges?/i);

    if (!match) return null;

    return Number(match[1].replace(/[\s\u00A0 ]/g, ""));
  }

  function updateDashboard() {
    const gemCharges = getGemGlovesCharges();

    let html = `<div style="font-size:17px;margin-bottom:6px;">📊 Melvor Helper</div>`;

    if (gemCharges === null) {
      html += `💎 Gem Gloves : non trouvés<br>`;
    } else {
      html += `💎 Gem Gloves : ${gemCharges} charges<br>`;

      if (gemCharges <= 0) {
        alert("Gem Gloves à 0 charge !");
      } else if (gemCharges <= 100) {
        html += `🚨 Gem Gloves bientôt vides<br>`;
      }
    }

    html += `<br><span style="font-size:12px;">Clique pour fermer</span>`;

    panel.innerHTML = html;

    if (gemCharges !== null && gemCharges <= 100) {
      panel.style.borderColor = "#ff3333";
      panel.style.background = "#3a0000";
    } else {
      panel.style.borderColor = "#00ff88";
      panel.style.background = "#111";
    }
  }

  panel.addEventListener("click", () => {
    clearInterval(window.__melvorDashboardInterval);
    window.__melvorDashboardInterval = null;
    panel.remove();
  });

  updateDashboard();

  window.__melvorDashboardInterval = setInterval(
    updateDashboard,
    CHECK_EVERY_MS
  );
})();