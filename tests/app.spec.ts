import { expect, test } from "@playwright/test"

test("학습 화면과 계산 결과를 표시한다", async ({ page }) => {
  await page.goto("/")

  await expect(page.getByRole("heading", { name: /중3 과학 멀티 학습 플랫폼/ })).toBeVisible()

  await page.getByLabel("물체의 질량 (m)").fill("2")
  await page.getByLabel("지표면 기준 높이 (h)").fill("5")
  await page.getByRole("button", { name: "위치 에너지 구하기" }).click()

  await expect(page.getByText("= 98.00")).toBeVisible()
})

test("주요 화면이 모바일부터 데스크톱까지 가로 넘침 없이 표시된다", async ({ page }) => {
  const viewports = [
    { name: "mobile", width: 375, height: 812 },
    { name: "tablet", width: 768, height: 1024 },
    { name: "desktop", width: 1280, height: 900 },
  ] as const

  for (const viewport of viewports) {
    await page.setViewportSize({ width: viewport.width, height: viewport.height })
    await page.goto("/")
    await expect(page.getByRole("navigation")).toBeVisible()
    await expect(page.locator(".animate-fadeIn")).toHaveCSS("opacity", "1")

    const hasHorizontalOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
    )
    expect(hasHorizontalOverflow).toBe(false)

    await page.screenshot({
      fullPage: true,
      path: `test-results/${viewport.name}.png`,
    })
  }
})

test("학습 탭과 가상 실험을 전환할 수 있다", async ({ page }) => {
  await page.goto("/")

  await page.getByRole("button", { name: "가상 실험실" }).click()
  await expect(page.getByRole("heading", { name: /가상 실험 1/ })).toBeVisible()

  await page.getByRole("button", { name: "OX 개념 퀴즈" }).click()
  await expect(page.getByRole("heading", { name: "중3 과학 OX 통합 단원 평가" })).toBeVisible()
})
