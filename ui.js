function start() {
  const frame = document.getElementById("game");
  const revive = document.getElementById("unlimited_life");
  const localFile = location.protocol === "file:";
  const expectedOrigin = localFile ? "null" : location.origin;
  const targetOrigin = localFile ? "*" : location.origin;

  function send(type, payload = {}) {
    frame.contentWindow.postMessage({ type, ...payload }, targetOrigin);
  }

  window.addEventListener("message", event => {
    if (event.source !== frame.contentWindow || event.origin !== expectedOrigin) return;
    const state = event.data;
    if (state?.type !== "autoRespawnState" || typeof state.enabled !== "boolean") return;
    revive.setAttribute("aria-pressed", String(state.enabled));
    revive.textContent = state.enabled ? "Reaparición activada" : "Reaparición desactivada";
  });

  revive.addEventListener("click", () => send("toggleAutoRespawn"));
  frame.addEventListener("load", () => send("getAutoRespawnState"));

  function addButton(container, label, type, payload, focusGame = false, className = "") {
    const button = document.createElement("button");
    button.type = "button";
    button.className = className;
    button.textContent = label;
    button.addEventListener("click", () => {
      send(type, payload);
      if (focusGame) {
        container.closest("details").open = false;
        frame.focus();
      }
    });
    container.appendChild(button);
  }

  const levels = document.getElementById("in_mapselect");
  for (let world = 1; world <= 8; world++) {
    for (let level = 1; level <= 4; level++) {
      addButton(levels, world + "-" + level, "setMap", { map: [world, level] }, true);
    }
  }
  addButton(levels, "Nivel aleatorio", "setMap", { map: ["Random", "Overworld"] }, true, "menu-wide");
  addButton(document.getElementById("in_editor"), "Crear un nivel", "startEditor", {}, true, "menu-wide");

  const options = document.getElementById("in_options");
  addButton(options, "Silenciar o reactivar audio", "toggleOption", { option: "Mute" }, false, "menu-wide");
  addButton(options, "Cambiar personaje", "toggleOption", { option: "Luigi" }, false, "menu-wide");
  addButton(options, "Cambiar velocidad", "toggleOption", { option: "FastFWD" }, false, "menu-wide");

  const keys = {
    up: "Saltar",
    down: "Agacharse",
    left: "Izquierda",
    right: "Derecha",
    sprint: "Correr",
    pause: "Pausar",
    mute: "Audio"
  };
  const mapping = document.getElementById("in_keymapping");
  for (const [action, description] of Object.entries(keys)) {
    const label = document.createElement("label");
    const input = document.createElement("input");
    input.type = "text";
    input.readOnly = true;
    input.addEventListener("keydown", event => {
      if (event.key === "Tab" || event.key === "Escape" || event.repeat) return;
      if (event.keyCode < 1 || event.keyCode > 255) return;
      event.preventDefault();
      send("setKey", { action, keyCode: event.keyCode });
      input.value = event.key;
    });
    label.append(description, input);
    mapping.appendChild(label);
  }
}

document.addEventListener("DOMContentLoaded", start);
