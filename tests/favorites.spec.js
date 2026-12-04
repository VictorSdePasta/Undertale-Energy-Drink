import { expect, test } from "@playwright/test"

const storageKey = "undertale-energy-favorites"
const products = [
  { name: "Determination", count: 112, color: "rgb(255, 56, 47)" },
  { name: "Patience", count: 87, color: "rgb(66, 229, 237)" },
  { name: "Integrity", count: 73, color: "rgb(67, 135, 255)" },
  { name: "Kindness", count: 96, color: "rgb(108, 222, 73)" },
  { name: "Justice", count: 64, color: "rgb(243, 231, 66)" },
  { name: "Bravery", count: 58, color: "rgb(255, 168, 50)" },
  { name: "Perseverance", count: 41, color: "rgb(210, 103, 239)" },
]

function cardFor(page, name) {
  return page.locator(".product-card").filter({
    has: page.getByRole("heading", { name, exact: true }),
  })
}

test("cada produto começa com coração vazado e contagem inicial", async ({ page }) => {
  await page.goto("/")
  await expect(page.locator(".product-card")).toHaveCount(7)

  for (const product of products) {
    const card = cardFor(page, product.name)
    const button = card.getByRole("button", { name: `Favoritar ${product.name}` })
    const heart = button.locator("path")
    await expect(button).toHaveAttribute("aria-pressed", "false")
    await expect(heart).toHaveCSS("fill", "rgba(0, 0, 0, 0)")
    await expect(heart).toHaveCSS("stroke", "rgb(192, 191, 189)")
    await expect(card.locator(".favorite-count")).toHaveText(
      `${product.count} almas gostaram desse produto`,
    )

    const titleBox = await card.getByRole("heading", { name: product.name }).boundingBox()
    const buttonBox = await button.boundingBox()
    const countBox = await card.locator(".favorite-count").boundingBox()
    expect(buttonBox.x).toBeGreaterThan(titleBox.x)
    expect(countBox.y).toBeGreaterThanOrEqual(buttonBox.y + buttonBox.height)
  }
})

for (const product of products) {
  test(`${product.name}: favoritar e desfavoritar alterna cor e contagem`, async ({ page }) => {
    await page.goto("/")
    const card = cardFor(page, product.name)
    const count = card.locator(".favorite-count")

    await card.getByRole("button", { name: `Favoritar ${product.name}` }).click()
    const likedButton = card.getByRole("button", {
      name: `Remover ${product.name} dos favoritos`,
    })
    await expect(likedButton).toHaveAttribute("aria-pressed", "true")
    await expect(likedButton.locator("path")).toHaveCSS("fill", product.color)
    await expect(count).toHaveText(`${product.count + 1} almas gostaram desse produto`)

    await likedButton.click()
    const unlikedButton = card.getByRole("button", { name: `Favoritar ${product.name}` })
    await expect(unlikedButton).toHaveAttribute("aria-pressed", "false")
    await expect(unlikedButton.locator("path")).toHaveCSS("fill", "rgba(0, 0, 0, 0)")
    await expect(count).toHaveText(`${product.count} almas gostaram desse produto`)
  })
}

test("favoritos são independentes e persistem após recarregar", async ({ page }) => {
  await page.goto("/")
  const determination = cardFor(page, "Determination")
  const patience = cardFor(page, "Patience")
  await determination.getByRole("button", { name: "Favoritar Determination" }).click()
  await expect(patience.locator(".favorite-count")).toHaveText("87 almas gostaram desse produto")
  await patience.getByRole("button", { name: "Favoritar Patience" }).click()

  await expect.poll(async () => page.evaluate((key) => {
    const stored = JSON.parse(localStorage.getItem(key))
    return [stored?.determination, stored?.patience]
  }, storageKey)).toEqual([
    { liked: true, count: 113 },
    { liked: true, count: 88 },
  ])

  await page.reload()
  await expect(determination.getByRole("button", {
    name: "Remover Determination dos favoritos",
  })).toHaveAttribute("aria-pressed", "true")
  await expect(determination.locator(".favorite-count")).toHaveText("113 almas gostaram desse produto")
  await expect(patience.getByRole("button", {
    name: "Remover Patience dos favoritos",
  })).toHaveAttribute("aria-pressed", "true")
  await expect(patience.locator(".favorite-count")).toHaveText("88 almas gostaram desse produto")

  await determination.getByRole("button", { name: "Remover Determination dos favoritos" }).click()
  await page.reload()
  await expect(determination.getByRole("button", { name: "Favoritar Determination" }))
    .toHaveAttribute("aria-pressed", "false")
  await expect(determination.locator(".favorite-count")).toHaveText("112 almas gostaram desse produto")
  await expect(patience.locator(".favorite-count")).toHaveText("88 almas gostaram desse produto")
})

test("exibe a forma singular para uma alma", async ({ page }) => {
  await page.addInitScript((key) => {
    localStorage.setItem(key, JSON.stringify({
      determination: { liked: false, count: 1 },
    }))
  }, storageKey)
  await page.goto("/")
  const card = cardFor(page, "Determination")
  await expect(card.locator(".favorite-count")).toHaveText("1 alma gostou desse produto")
  await card.getByRole("button", { name: "Favoritar Determination" }).click()
  await expect(card.locator(".favorite-count")).toHaveText("2 almas gostaram desse produto")
})

test("dados inválidos no localStorage recuperam as contagens iniciais", async ({ page }) => {
  await page.addInitScript((key) => localStorage.setItem(key, "{inválido"), storageKey)
  await page.goto("/")
  await expect(cardFor(page, "Determination").locator(".favorite-count"))
    .toHaveText("112 almas gostaram desse produto")
  await cardFor(page, "Determination")
    .getByRole("button", { name: "Favoritar Determination" }).click()
  await expect(cardFor(page, "Determination").locator(".favorite-count"))
    .toHaveText("113 almas gostaram desse produto")
})
