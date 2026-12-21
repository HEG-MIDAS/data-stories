# nginx stable (1.30.x) : reconstruire l'image (workflow_dispatch) pour suivre ses correctifs.
FROM nginx:1.30
COPY . /usr/share/nginx/html
WORKDIR /usr/share/nginx/html
RUN chown -R nginx:nginx *
