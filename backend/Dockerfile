FROM python:3.11-slim

# Previne Python de escrever arquivos .pyc
ENV PYTHONDONTWRITEBYTECODE=1
# Previne Python de fazer buffer do stdout e stderr
ENV PYTHONUNBUFFERED=1

WORKDIR /app

# Instala dependências do sistema
RUN apt-get update && apt-get install -y \
    postgresql-client \
    && rm -rf /var/lib/apt/lists/*

# Instala dependências Python
COPY requirements.txt .
RUN pip install --upgrade pip && pip install -r requirements.txt

# Copia o projeto
COPY . .

# Cria diretório para arquivos estáticos
RUN mkdir -p /app/staticfiles

EXPOSE 8007

# O comando será sobrescrito no docker-compose
CMD ["python", "manage.py", "runserver", "0.0.0.0:8007"]
