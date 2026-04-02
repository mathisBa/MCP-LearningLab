# Sujet

Vous disposez d'un serveur MCP Airbnb avec un premier tool deja fonctionnel :

- `airbnb_search`

Votre objectif est d'ajouter un deuxieme tool :

- `airbnb_listing_details`

## Contraintes

- ne pas casser le tool existant
- garder une separation claire entre `src/server.js` et `src/data/`
- conserver une declaration lisible avec `server.registerTool(...)`

## Attendu

- un fichier dedie dans `src/data/` pour la logique du detail
- un nouveau `server.registerTool(...)` dans `src/server.js`
- un schema d'entree propre pour le tool
