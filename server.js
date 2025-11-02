import express from "express";
import { chromium } from "@playwright/test";

const app = express();

app.get("/render", async (req, res) => {
  const target = req.query.url;
  if (!target) return res.status(400).send("Missing url");

  let browser;
  try {
    browser = await chromium.launch({ headless: true });
    const ctx = await browser.newContext({
      userAgent:
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 " +
        "(KHTML, like Gecko) Chrome/123.0.0.0 Safari/537.36",
      locale: "el-GR"
    });
    const page = await ctx.newPage();

    await page.goto(target, { waitUntil: "networkidle", timeout: 30000 });

    // Help late JS loaders
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await page.waitForFunction(() => {
      const tables = Array.from(document.querySelectorAll("table"));
      return tables.some(t => t.rows && t.rows.length > 5);
    }, { timeout: 20000 }).catch(() => {});
    await page.waitForTimeout(2000);

    const html = await page.content();
    res.set("Content-Type", "text/html; charset=UTF-8");
    res.set("Access-Control-Allow-Origin", "*");
    res.send(html);
  } catch (e) {
    res.status(500).send("Renderer error: " + e.message);
  } finally {
    if (browser) await browser.close();
  }
});

app.get("/", (_req, res) => res.send("OK"));
const port = process.env.PORT || 3000;
app.listen(port, () => console.log("Server on " + port));
