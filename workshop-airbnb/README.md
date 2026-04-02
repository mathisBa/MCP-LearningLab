# Workshop Airbnb MCP

Deux versions sont fournies :

- `starter/` : version de depart avec seulement la recherche
- `solution/` : version complete avec le detail d'une annonce

## Objectif pedagogique

Montrer comment :

- separer la couche `data` du serveur MCP
- garder une structure claire avec `server.registerTool(...)`
- enrichir progressivement un serveur MCP existant

## Structure

- `src/server.js` : declaration MCP
- `src/data/` : logique metier et acces aux donnees Airbnb
- `src/util.js` : utilitaires de nettoyage et de projection

## Progression

- `starter` : `airbnb_search`
- `solution` : `airbnb_search` + `airbnb_listing_details`

## Idee de bonus

Le workshop peut etre prolonge avec un deuxieme MCP connecte a `Gemini CLI` pour enrichir l'assistant voyage :

- activites
- hotels
- vols

Catalogue utile :

- `https://mcpservers.org/`

Point important :

- ne branchez pas un MCP tiers sans verifier qui le maintient, ce qu'il expose et quels acces il demande
