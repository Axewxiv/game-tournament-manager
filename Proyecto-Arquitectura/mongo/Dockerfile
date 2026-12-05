FROM mongo:7

# Los scripts .js/.sh de esta carpeta se ejecutan UNA sola vez,
# la primera vez que el contenedor arranca con un volumen vacío.
COPY init/ /docker-entrypoint-initdb.d/
