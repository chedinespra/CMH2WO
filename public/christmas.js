/* FATAL MENU - CHRISTMAS INTRO */
(() => {
  const intro = document.getElementById("christmasIntro");
  if (!intro) return;

  const closeIntro = () => {
    intro.classList.add("hidden");
    intro.setAttribute("aria-hidden", "true");
  };

  const enter = document.getElementById("christmasEnter");
  const skip = document.getElementById("christmasSkip");

  enter?.addEventListener("click", closeIntro);
  skip?.addEventListener("click", closeIntro);

  const snowContainer = document.getElementById("christmasSnow");
  if (snowContainer && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    for (let i = 0; i < 32; i++) {
      const snow = document.createElement("span");
      snow.className = "christmas-snow";
      snow.textContent = "❄";
      snow.style.left = Math.random() * 100 + "%";
      snow.style.fontSize = (8 + Math.random() * 10) + "px";
      snow.style.animationDuration = (8 + Math.random() * 12) + "s";
      snow.style.animationDelay = (-Math.random() * 18) + "s";
      snowContainer.appendChild(snow);
    }
  }
})();
