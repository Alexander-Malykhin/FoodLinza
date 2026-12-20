FROM node:24-bookworm-slim@sha256:57701ab7c5e907b8a28c043c4ae5dad66156fc2016bc05602f07d688cf2c0202 AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY index.html tsconfig*.json vite.config.ts ./
COPY src ./src
COPY tests ./tests
COPY public ./public
RUN npm run build

# Вычисляем CSP по итоговому HTML, чтобы ранний выбор темы работал до запуска React.
COPY docker/nginx.conf ./
RUN node --input-type=module <<'JS'
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
const html = readFileSync('dist/index.html', 'utf8');
const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
if (scripts.length !== 1) throw new Error('Expected a single theme initializer');
const hash = createHash('sha256').update(scripts[0][1].replaceAll('\r\n', '\n')).digest('base64');
const config = readFileSync('nginx.conf', 'utf8');
writeFileSync('nginx.conf', config.replace('__THEME_HASH__', hash));
JS

FROM nginx:stable-alpine@sha256:83cc137be6094da4a311e2882a048eb15d463ff06250f4c05dd611d27468bdce
COPY --from=build /app/nginx.conf /etc/nginx/nginx.conf
COPY --from=build /app/dist/ /srv/foodlinza/
USER nginx
EXPOSE 8080
RUN nginx -t
ENTRYPOINT ["nginx"]
CMD ["-g", "daemon off;"]
