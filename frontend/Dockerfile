FROM node:24-slim AS build
ARG NEXT_PUBLIC_API_URL=/api
ENV NEXT_TELEMETRY_DISABLED=1 PORTFOLIO_STANDALONE=1
# Keep npm dependencies and Next's intermediate cache off the VM's persistent disk.
RUN --mount=type=bind,source=.,target=/src --mount=type=tmpfs,target=/build \
    cd /build && cp -a /src/. . && npm ci --cache /build/.npm --no-audit --no-fund && \
    npm run build && mkdir /release && cp -a frontend/.next/standalone/. /release/ && \
    test -f /release/frontend/server.js && cp -a frontend/public /release/frontend/public && \
    cp -a frontend/.next/static /release/frontend/.next/static

FROM node:24-slim
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 HOSTNAME=0.0.0.0 PORT=3000
WORKDIR /app
COPY --from=build --chown=node:node /release/ ./
USER node
EXPOSE 3000
CMD ["node", "frontend/server.js"]
