FROM python:3.13-slim
WORKDIR /ehr
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt && pip uninstall --yes --root-user-action=ignore pip
COPY main.py .
RUN useradd --no-create-home --uid 10001 ehr
USER 10001
EXPOSE 8090
HEALTHCHECK CMD ["python", "-c", "import urllib.request; urllib.request.urlopen('http://localhost:8090/health')"]
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8090", "--no-access-log"]
