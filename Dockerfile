ARG DOCKER_REGISTRY=docker.io/library

FROM ${DOCKER_REGISTRY}/node:22-alpine AS builder

ARG NPM_REGISTRY=https://registry.npmjs.org

RUN npm --registry ${NPM_REGISTRY} install npm -g

COPY package.json /package.json
COPY package-lock.json /package-lock.json
COPY _common /_common
RUN npm --registry ${NPM_REGISTRY} install --omit=optional

COPY src /src
COPY tsconfig.json /tsconfig.json

RUN npm run build

COPY default_config.toml /dist/config.toml

RUN node /dist/index.js --version

FROM ${DOCKER_REGISTRY}/node:22-alpine

USER root

ENV NODE_ENV=production
ENV NPM_CONFIG_PREFIX=/home/node/.npm-global
ENV PATH=$PATH:/home/node/.npm-global/bin

WORKDIR /customer-metrics-calculator

ENTRYPOINT [ "node" ]
CMD [ "index.js", "--config", "config.toml" ]


COPY --from=builder /dist /customer-metrics-calculator

RUN chown -R node:node /customer-metrics-calculator
USER node

RUN node --version && \
    npm --version && \
    cd /customer-metrics-calculator && \
    npm ci && \
    node index.js -v