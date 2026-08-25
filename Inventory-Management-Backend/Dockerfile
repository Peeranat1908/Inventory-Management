FROM golang:1.25-alpine

RUN apk add --no-cache make \
    && mkdir -p /app \
    && go install github.com/air-verse/air@latest

WORKDIR /app

COPY go.mod go.sum ./
RUN go mod download

COPY internal/ internal/
COPY config/ config/
COPY migration/ migration/
COPY main.go ./

CMD ["air"]