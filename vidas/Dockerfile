# Python 3.11 : derniere version pour laquelle pandas 1.5.3 (requirements.txt) a des wheels.
FROM python:3.11-slim

WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY . .

# gunicorn plutot que le serveur de developpement de Flask (run.py), sans mode debug.
ENTRYPOINT ["gunicorn", "--bind", "0.0.0.0:80", "--workers", "2", "--access-logfile", "-", "run:app"]
