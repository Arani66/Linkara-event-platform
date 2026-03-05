# ── Stage 1: Dependencies ────────────────────────────────────
FROM python:3.11-slim AS builder

WORKDIR /app

# Install build-essential for packages like psycopg2 or grpcio
RUN apt-get update && apt-get install -y --no-install-recommends \
    build-essential \
    libpq-dev \
    && rm -rf /var/lib/apt/lists/*

COPY requirements.txt .
RUN pip install --no-cache-dir --user -r requirements.txt

# ── Stage 2: Production ──────────────────────────────────────
FROM python:3.11-slim AS production

WORKDIR /app

# Install runtime library for Postgres
RUN apt-get update && apt-get install -y --no-install-recommends \
    libpq5 \
    && rm -rf /var/lib/apt/lists/*

COPY --from=builder /root/.local /root/.local
COPY . .

# Environment Setup
ENV PATH=/root/.local/bin:$PATH
ENV PYTHONUNBUFFERED=1
ENV PYTHONDONTWRITEBYTECODE=1
ENV PORT=8000

# Fixed: Debian/Ubuntu syntax for non-root user
RUN groupadd -g 1001 appgroup && \
    useradd -r -u 1001 -g appgroup appuser

# Fix permissions for the app directory
RUN chown -R appuser:appgroup /app
USER appuser

EXPOSE 8000

# Dynamic Healthcheck using the internal port
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD python -c "import urllib.request; urllib.request.urlopen(f'http://localhost:{os.environ.get(\"PORT\", 8000)}/health')" || exit 1

# Start using shell form to allow the $PORT variable to work
CMD uvicorn main:app --host 0.0.0.0 --port ${PORT}