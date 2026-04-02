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

## Tache bonus

Si vous terminez en avance, enrichissez `Gemini CLI` avec un deuxieme MCP utile pour un voyageur.

Exemples d'idees :

- recherche d'activites
- recherche d'hotels
- recherche de vols
- tout autre MCP pertinent pour preparer un sejour

Source possible :

- `https://mcpservers.org/`

## Attention securite

Ne branchez pas un MCP tiers au hasard.

Avant d'en choisir un, verifiez au minimum :

- qui maintient le serveur
- si le depot est identifiable et lisible
- quelles actions il expose
- s'il demande des secrets ou des acces sensibles
- s'il execute des actions d'ecriture ou seulement de lecture

Regle simple :

- privilegiez un MCP officiel ou un projet clairement documente
- evitez les serveurs opaques, trop permissifs ou demandant des credentials non necessaires
