# ✅ Playwright's official image – includes all browsers
FROM mcr.microsoft.com/playwright:v1.46.1-jammy

WORKDIR /app

# Copy only package first → use cache better
COPY package.json package-lock.json* ./

# Install deps
RUN npm ci --omit=dev

# ✅ Download Chromium browser required by Playwright
RUN npx playwright install --with-deps chromium

COPY . .

# Expose port Render uses
EXPOSE 3000

CMD ["npm", "start"]
