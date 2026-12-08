import { expect, test } from "@playwright/test";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const localEntry = pathToFileURL(resolve("index.html")).href;

for (const [mode, entry] of [["HTTP", "/"], ["archivo local", localEntry]]) {
  test("abre el juego y cambia de nivel por " + mode, async ({ page }) => {
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    await page.goto(entry);
    const game = page.frameLocator("#game");
    await expect(game.locator("#data_display")).toContainText("1-1");

    await page.getByRole("button", { name: "Reaparición desactivada" }).click();
    await expect(page.getByRole("button", { name: "Reaparición activada" })).toHaveAttribute("aria-pressed", "true");
    await page.getByText("Niveles", { exact: true }).click();
    await page.getByRole("button", { name: "5-2", exact: true }).click();
    await expect(game.locator("#data_display")).toContainText("5-2");
    const frame = page.frames().find(candidate => candidate.url().endsWith("/mario.html"));
    const skyCoins = await frame.evaluate(() => {
      window.shiftToLocation(4);
      return window.area.precharacters.filter(item => item.type === window.Coin).length;
    });
    expect(skyCoins).toBe(38);
    expect(errors).toEqual([]);
  });
}

test("permite moverse y saltar desde la entrada directa", async ({ page }) => {
  await page.goto(pathToFileURL(resolve("mario.html")).href);
  await expect(page.locator("#data_display")).toContainText("1-1");
  await page.locator("canvas").first().click({ position: { x: 380, y: 260 } });

  const initialX = await page.evaluate(() => window.player.left);
  await page.keyboard.down("ArrowRight");
  await expect.poll(() => page.evaluate(() => window.player.left)).toBeGreaterThan(initialX + 4);
  await page.keyboard.up("ArrowRight");

  await expect.poll(() => page.evaluate(() => Boolean(window.player.resting))).toBe(true);
  const initialY = await page.evaluate(() => window.player.top);
  await page.keyboard.down("Space");
  await expect.poll(() => page.evaluate(() => window.player.top)).toBeLessThan(initialY - 4);
  await page.keyboard.up("Space");

  await page.getByRole("button", { name: "Reaparición desactivada" }).click();
  await expect(page.getByRole("button", { name: "Reaparición activada" })).toBeVisible();
});

test("el silencio desde el menú persiste al recargar y el récord arranca desde cero", async ({ page }) => {
  await page.goto("/");
  const game = page.frameLocator("#game");
  await expect(game.locator("#data_display")).toContainText("1-1");
  await page.getByText("Opciones", { exact: true }).click();
  await page.getByRole("button", { name: "Silenciar o reactivar audio" }).click();
  await expect.poll(() => page.evaluate(() => localStorage.getItem("muted"))).toBe("true");
  await page.reload();
  await expect(game.locator("#data_display")).toContainText("1-1");
  await page.getByText("Opciones", { exact: true }).click();
  await page.getByRole("button", { name: "Silenciar o reactivar audio" }).click();
  await expect.poll(() => page.evaluate(() => localStorage.getItem("muted"))).toBe("false");

  const frame = page.frames().find(candidate => candidate.url().endsWith("/mario.html"));
  const best = await frame.evaluate(() => {
    window.score(100);
    return localStorage.getItem("highscore");
  });
  expect(best).toBe("100");
});

test("importa un nivel JSON, conserva sus objetos y recupera el guardado", async ({ page }) => {
  await page.goto("/");
  const game = page.frameLocator("#game");
  await expect(game.locator("#data_display")).toContainText("1-1");
  await page.evaluate(() => localStorage.setItem("editorLastFunc", "Texto de un nivel anterior"));
  await page.getByText("Editor", { exact: true }).click();
  await page.getByRole("button", { name: "Crear un nivel" }).click();
  await expect(game.locator("#sidebar")).toBeVisible();
  await game.getByRole("button", { name: "Cargar" }).click();
  await game.getByText("Copiar el nivel guardado en una versión anterior").click();
  await expect(game.getByRole("textbox", { name: "Texto original del nivel anterior" }))
    .toHaveValue("Texto de un nivel anterior");

  const textarea = game.getByRole("textbox", { name: "Datos JSON del nivel" });
  await textarea.fill("{");
  await game.getByRole("button", { name: "Aceptar" }).click();
  await expect(game.getByRole("status")).toContainText("formato JSON");

  const level = {
    version: 1,
    setting: "Overworld",
    time: 300,
    items: [
      { group: "solids", type: "Floor", x: 0, y: 0, options: { width: 24 } },
      { group: "solids", type: "Block", x: 64, y: 32, options: { contents: "1Up Mushroom", hidden: false } },
      { group: "solids", type: "Pipe", x: 113, y: 24, options: { height: 24, Pirhana: true } },
      { group: "scenery", type: "Bush1", x: 1000, y: 12, options: {} }
    ]
  };
  await textarea.fill(JSON.stringify(level));
  await game.getByRole("button", { name: "Aceptar" }).click();
  await expect(textarea).toBeHidden();
  await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem("superMiku.editorLevel.v1")))).toEqual(level);
  await page.reload();
  await expect(game.locator("#data_display")).toContainText("1-1");
  await page.getByText("Editor", { exact: true }).click();
  await page.getByRole("button", { name: "Crear un nivel" }).click();
  await expect(game.locator("#sidebar")).toBeVisible();
  await game.getByRole("button", { name: "Guardar" }).click();
  const exported = JSON.parse(await textarea.inputValue());
  expect(exported.items).toEqual(level.items);
  await game.getByRole("button", { name: "Aceptar" }).click();
  await expect(textarea).toBeHidden();
  await expect(game.locator("#controls #Cancel")).toBeAttached();
});

test("el conversor de sprites muestra el nombre del archivo como texto", async ({ page }) => {
  await page.goto("/parser/parser.html");
  await page.evaluate(async () => {
    const image = document.createElement("canvas");
    image.width = image.height = 2;
    const context = image.getContext("2d");
    context.fillStyle = "red";
    context.fillRect(0, 0, 2, 2);
    const png = await new Promise(resolve => image.toBlob(resolve));
    const dataTransfer = new DataTransfer();
    dataTransfer.items.add(new File([png], "foto<&>.png", { type: "image/png" }));
    document.querySelector("#dropzone").dispatchEvent(new DragEvent("drop", { bubbles: true, dataTransfer }));
  });
  await expect(page.locator(".output .status strong")).toHaveText("foto<&>.png");
});
