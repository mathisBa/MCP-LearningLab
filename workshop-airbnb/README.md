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
