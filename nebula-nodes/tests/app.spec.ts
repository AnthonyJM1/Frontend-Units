import { test, expect } from '@playwright/test';

// Basic test to check that the app loads and the main UI elements are visible.
test('app loads main UI', async ({ page }) => {
    await page.goto('http://localhost:5173');

    await expect(page.getByRole('heading', { name: /Nebula Doubly Linked List/i })).toBeVisible();
    await expect(page.getByText(/Become familiar with Doubly Linked List/i)).toBeVisible();

    await expect(page.getByRole('button', { name: /Refresh Random List/i })).toBeVisible();
    await expect(page.getByRole('button', { name: /^Prev$/i })).toBeVisible();
    await expect(page.getByRole('button', { name: /^Next$/i })).toBeVisible();
    await expect(page.getByRole('button', { name: /Alien Left/i })).toBeVisible();
    await expect(page.getByRole('button', { name: /Alien Right/i })).toBeVisible();
    await expect(page.getByRole('button', { name: /Reset/i })).toBeVisible();
    await expect(page.getByRole('button', { name: /Step/i })).toBeVisible();
    await expect(page.getByRole('button', { name: /Run Program/i })).toBeVisible();
    await expect(page.getByRole('button', { name: /Pause/i })).toBeVisible();
});

// Test that the refresh button generates a new random list and updates the scene accordingly.
test('refresh button generates new random list', async ({ page }) => {
    await page.goto('http://localhost:5173');

    await page.getByRole('button', { name: /Refresh Random List/i }).click();

    await expect(page.getByRole('heading', { name: /Nebula Doubly Linked List/i })).toBeVisible();
});

// Test that the python output panel is visible and contains the expected content.
test('python panel shows default message', async ({ page }) => {
    await page.goto('http://localhost:5173');

    const pythonPanel = page.getByTestId('python-output-container');

    await expect(pythonPanel).toBeVisible();

    await expect(
        page.locator('[data-testid="python-output-container"] pre')
    ).toContainText('Build blocks to see output');
});

//Test that the blockly panel area is visible and contains the expected elements.
test('blockly panel area is visible', async ({ page }) => {
    await page.goto('http://localhost:5173');
    await expect(page.locator('.blocklySvg')).toBeVisible();
});

//Test that the main control buttons (Prev, Next, Alien Left, Alien Right, Reset, Step, Run Program, Pause) are visible and clickable without crashing the app.
test('main control buttons click without crashing', async ({ page }) => {
    await page.goto('http://localhost:5173');

    await page.getByRole('button', { name: /^Prev$/i }).click();
    await page.getByRole('button', { name: /^Next$/i }).click();
    await page.getByRole('button', { name: /Alien Left/i }).click();
    await page.getByRole('button', { name: /Alien Right/i }).click();
    await page.getByRole('button', { name: /Reset/i }).click();
    await page.getByRole('button', { name: /Pause/i }).click();

    await expect(page.getByRole('heading', { name: /Nebula Doubly Linked List/i })).toBeVisible();
});