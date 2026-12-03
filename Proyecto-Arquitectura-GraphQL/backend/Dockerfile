#Servidor graphQL (Se importa Node, Apollo y Express)
FROM node:22-alpine

ENV NODE_ENV=production
WORKDIR /app

#Primero solo los package*.json: asi la capa de dependencias se cachea
#y no se reinstala en cada cambio de codigo
COPY package*.json ./ 
RUN npm ci --omit=dev 

#codigo de la app (node_modules y zips quedan fuera por el .dockerignore)
COPY . .

#Ejecutar como usuario sin privilegios
USER node

#se toma el puerto 3000 para exponerlo al host
EXPOSE 3000

#Post (no Get) por que apollo server 5 bloquea GET sin cabecera de preflight (CSRF)
HEALTHCHECK --interval=15s --timeout=5s --start-period=20s --retries=3 \
  CMD node -e "fetch('http://localhost:'+(process.env.PORT||3000)+'/graphql',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({query:'{__typename}'})}).then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"

CMD ["node", "server.js"]