# Hugging Face Docker Space image for api-reflective-learning.
#
# Built from the context that `deploy/build-space.sh` assembles: locked third-party
# requirements plus wheels of the uv workspace packages, so the Space never needs
# the monorepo. Spaces run the container as uid 1000 and route traffic to port 7860.
FROM python:3.12-slim

RUN useradd --create-home --uid 1000 user
USER user
ENV HOME=/home/user \
    PATH=/home/user/.local/bin:$PATH \
    PYTHONUNBUFFERED=1 \
    FASTEMBED_CACHE_PATH=/home/user/.cache/fastembed \
    REFLECTIVE_EMBEDDING_BACKEND=fastembed
WORKDIR /home/user/app

COPY --chown=user requirements.txt ./
RUN pip install --no-cache-dir --user -r requirements.txt
COPY --chown=user wheels/ ./wheels/
RUN pip install --no-cache-dir --user --no-deps wheels/*.whl

# Bake the grading model into the image so cold starts skip the ~90 MB download.
RUN python -c "from fastembed import TextEmbedding; from py_reflective_nlp.embeddings import DEFAULT_EMBEDDING_MODEL as m; TextEmbedding(model_name=m)"

EXPOSE 7860
CMD ["uvicorn", "api_reflective_learning.main:app", "--host", "0.0.0.0", "--port", "7860", "--proxy-headers", "--forwarded-allow-ips", "*"]
