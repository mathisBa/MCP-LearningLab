#!/usr/bin/env node

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import {
  ensureRobotsTxtLoaded,
  isDebugEnabled,
  shouldIgnoreRobotsTxt,
} from "./data/airbnb-client.js";
import { getAirbnbListingDetails } from "./data/airbnb-details.js";
import { searchAirbnb } from "./data/airbnb-search.js";

const server = new McpServer({
  name: "airbnb",
  version: "0.1.0",
});

console.error(
  `Serveur demarre avec l'option : ${
    shouldIgnoreRobotsTxt() ? "ignore-robots-txt" : "respect-robots-txt"
  }${isDebugEnabled() ? " + debug" : ""}`
);

server.registerResource(
  "guide-recherche-airbnb",
  "airbnb://guide/recherche",
  {
    title: "Guide de recherche Airbnb",
    description: "Explique comment utiliser correctement le tool de recherche Airbnb.",
    mimeType: "application/json",
  },
  async (uri) => ({
    contents: [
      {
        uri: uri.href,
        text: JSON.stringify(
          {
            tool: "airbnb_search",
            exemples: [
              {
                location: "Marseille",
                checkin: "2026-05-18",
                checkout: "2026-05-21",
                adults: 2,
              },
              {
                location: "Lyon",
                minPrice: 200,
                maxPrice: 450,
                adults: 1,
              },
            ],
            conseils: [
              "Toujours fournir un lieu explicite.",
              "Ajouter checkin et checkout pour des resultats plus utiles.",
              "Fournir les liens directs a l'utilisateur.",
            ],
          },
          null,
          2
        ),
      },
    ],
  })
);

server.registerPrompt(
  "assistant-voyage-airbnb",
  {
    title: "Assistant voyage Airbnb",
    description: "Cadre une reponse utile pour aider un utilisateur a chercher un logement.",
    argsSchema: {
      ton: z
        .string()
        .default("clair et rassurant")
        .describe("Ton attendu dans la reponse"),
    },
  },
  ({ ton }) => ({
    messages: [
      {
        role: "user",
        content: {
          type: "text",
          text:
            `Tu es un assistant voyage specialise Airbnb. Reponds en francais, avec un ton ${ton}. ` +
            "Quand c'est pertinent, utilise les tools disponibles pour rechercher des annonces. " +
            "Mets en avant les informations utiles pour choisir un logement.",
        },
      },
    ],
  })
);

server.registerTool(
  "airbnb_search",
  {
    title: "Recherche Airbnb",
    description:
      "Recherche des annonces Airbnb avec filtres et pagination. Fournissez les liens directs a l'utilisateur.",
    inputSchema: {
      location: z
        .string()
        .describe("Lieu a rechercher, par exemple une ville ou un quartier"),
      placeId: z.string().optional().describe("Place ID Google Maps"),
      checkin: z
        .string()
        .optional()
        .describe("Date d'arrivee au format YYYY-MM-DD"),
      checkout: z
        .string()
        .optional()
        .describe("Date de depart au format YYYY-MM-DD"),
      adults: z.number().optional().describe("Nombre d'adultes"),
      children: z.number().optional().describe("Nombre d'enfants"),
      infants: z.number().optional().describe("Nombre de bebes"),
      pets: z.number().optional().describe("Nombre d'animaux"),
      minPrice: z.number().optional().describe("Prix minimum du sejour"),
      maxPrice: z.number().optional().describe("Prix maximum du sejour"),
      cursor: z.string().optional().describe("Curseur de pagination"),
      ignoreRobotsText: z
        .boolean()
        .optional()
        .describe("Ignorer les regles du robots.txt pour cette requete"),
    },
  },
  async (params) => {
    await ensureRobotsTxtLoaded();
    return searchAirbnb(params);
  }
);

// TODO Workshop:
// Ajoutez ici le tool `airbnb_listing_details`.
// Indice : utilisez la fonction `getAirbnbListingDetails(params)`
// deja disponible dans `./data/airbnb-details.js`.
//
// Bonus suggere :
// 1. Ajoutez une resource dynamique pour le detail d'une annonce.
//    Exemple d'idee : `airbnb://listing/{id}`
// 2. Ajoutez un prompt pour comparer plusieurs logements.
//    Exemple d'idee : `comparateur-logements-airbnb`

const transport = new StdioServerTransport();
await server.connect(transport);
console.error("Serveur MCP Airbnb lance sur stdio");
