FROM alpine:latest

RUN apk update && apk add \
    python3 \
    py3-pip \
    py3-virtualenv \
    curl \
    git \
    nodejs \
    npm

RUN node -v && npm -v

ENV LANG=en_US.utf8
ENV ACTUAL_ENVIRONMENT="CONTAINER"

RUN python3 -m venv /opt/venv

ENV PATH="/opt/venv/bin:$PATH"

WORKDIR /app

COPY requirements.txt .

RUN pip install --no-cache-dir --timeout 500 --retries 3 -r requirements.txt

COPY . .

CMD ["python3", "main.py"]
