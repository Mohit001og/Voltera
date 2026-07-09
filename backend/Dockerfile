# ==========================================
# Base stage: Install Python dependencies
# ==========================================
FROM python:3.11-slim AS base

WORKDIR /app

# Install system dependencies (build-essential for compiling C modules, libpq-dev for psycopg2, and binutils/gdal-bin for PostGIS/Shapely support)
RUN apt-get update && apt-get install -y --no-install-recommends \
    build-essential \
    libpq-dev \
    binutils \
    libproj-dev \
    gdal-bin \
    && rm -rf /var/lib/apt/lists/*

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# ==========================================
# Development stage
# ==========================================
FROM base AS development

# Copy configuration files first, source will be mounted as volume
COPY pyproject.toml .

EXPOSE 8000
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000", "--reload"]

# ==========================================
# Production stage
# ==========================================
FROM base AS production

COPY . .

EXPOSE 8000
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
