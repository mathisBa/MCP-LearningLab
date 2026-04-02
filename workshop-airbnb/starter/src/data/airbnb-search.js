import * as cheerio from "cheerio";
import {
  BASE_URL,
  buildRobotsError,
  fetchWithUserAgent,
  isDebugEnabled,
  isPathAllowed
} from "./airbnb-client.js";
import {
  cleanObject,
  findFirstNestedMatch,
  flattenArraysInObject,
  pickBySchema
} from "../util.js";

const SEARCH_RESULT_SCHEMA = {
  demandStayListing: {
    id: true,
    description: true,
    location: true
  },
  badges: {
    text: true
  },
  structuredContent: {
    mapCategoryInfo: {
      body: true
    },
    mapSecondaryLine: {
      body: true
    },
    primaryLine: {
      body: true
    },
    secondaryLine: {
      body: true
    }
  },
  avgRatingA11yLabel: true,
  listingParamOverrides: true,
  structuredDisplayPrice: {
    primaryLine: {
      accessibilityLabel: true
    },
    secondaryLine: {
      accessibilityLabel: true
    },
    explanationData: {
      title: true,
      priceDetails: {
        items: {
          description: true,
          priceString: true
        }
      }
    }
  }
};

export function buildSearchUrl(params) {
  const {
    location,
    placeId,
    checkin,
    checkout,
    adults = 1,
    children = 0,
    infants = 0,
    pets = 0,
    minPrice,
    maxPrice,
    cursor
  } = params;

  const searchUrl = new URL(`${BASE_URL}/s/${encodeURIComponent(location)}/homes`);

  if (placeId) {
    searchUrl.searchParams.append("place_id", placeId);
  }
  if (checkin) {
    searchUrl.searchParams.append("checkin", checkin);
  }
  if (checkout) {
    searchUrl.searchParams.append("checkout", checkout);
  }

  const adultsInt = parseInt(adults.toString(), 10);
  const childrenInt = parseInt(children.toString(), 10);
  const infantsInt = parseInt(infants.toString(), 10);
  const petsInt = parseInt(pets.toString(), 10);

  if (adultsInt + childrenInt > 0) {
    searchUrl.searchParams.append("adults", adultsInt.toString());
    searchUrl.searchParams.append("children", childrenInt.toString());
    searchUrl.searchParams.append("infants", infantsInt.toString());
    searchUrl.searchParams.append("pets", petsInt.toString());
  }

  if (minPrice) {
    searchUrl.searchParams.append("price_min", minPrice.toString());
  }
  if (maxPrice) {
    searchUrl.searchParams.append("price_max", maxPrice.toString());
  }
  if (cursor) {
    searchUrl.searchParams.append("cursor", cursor);
  }

  return searchUrl;
}

export async function searchAirbnb(params) {
  const { ignoreRobotsText = false } = params;
  const searchUrl = buildSearchUrl(params);
  const path = searchUrl.pathname + searchUrl.search;

  if (!ignoreRobotsText && !isPathAllowed(path)) {
    return buildRobotsError(searchUrl.toString());
  }

  try {
    const response = await fetchWithUserAgent(searchUrl.toString());
    const html = await response.text();
    const $ = cheerio.load(html);
    const debug = {
      status: response.status,
      searchUrl: searchUrl.toString(),
      htmlLength: html.length,
      hasDeferredState: $("#data-deferred-state-0").length > 0,
      hasNiobeMinimalClientData: html.includes("niobeMinimalClientData")
    };

    if (isDebugEnabled()) {
      console.error("DEBUG airbnb_search", debug);
    }

    const scriptElement = $("#data-deferred-state-0").first();
    if (!scriptElement.length) {
      throw new Error(
        `Impossible de trouver #data-deferred-state-0 dans la page Airbnb. ${JSON.stringify(debug)}`
      );
    }

    const rawScript = $(scriptElement).text();
    if (!rawScript) {
      throw new Error(
        `Le script #data-deferred-state-0 est vide. ${JSON.stringify(debug)}`
      );
    }

    const parsedState = JSON.parse(rawScript);
    const resultsContainer = findFirstNestedMatch(
      parsedState,
      (value) =>
        Array.isArray(value?.searchResults) &&
        Object.prototype.hasOwnProperty.call(value, "paginationInfo")
    );
    const results = resultsContainer;

    if (!results?.searchResults || !Array.isArray(results.searchResults)) {
      throw new Error(
        `Structure Airbnb inattendue pour les resultats de recherche. ${JSON.stringify({
          ...debug,
          deferredStatePreviewKeys: Object.keys(parsedState).slice(0, 10)
        })}`
      );
    }

    cleanObject(results);

    const searchResults = results.searchResults
      .map((result) => flattenArraysInObject(pickBySchema(result, SEARCH_RESULT_SCHEMA)))
      .map((result) => {
        const encodedId = result?.demandStayListing?.id;
        if (!encodedId) {
          return {
            url: null,
            ...result
          };
        }

        const id = atob(encodedId).split(":")[1];

        return {
          id,
          url: `${BASE_URL}/rooms/${id}`,
          ...result
        };
      });

    const paginationInfo = results.paginationInfo ?? null;

    if (searchResults.length === 0) {
      throw new Error(
        `La page Airbnb a ete parsee mais aucun resultat exploitable n'a ete trouve. ${JSON.stringify(debug)}`
      );
    }

    return {
      content: [
        {
          type: "text",
          text: JSON.stringify(
            {
              debug,
              searchUrl: searchUrl.toString(),
              searchResults,
              paginationInfo
            },
            null,
            2
          )
        }
      ],
      isError: false
    };
  } catch (error) {
    return {
      content: [
        {
          type: "text",
          text: JSON.stringify(
            {
              error: error instanceof Error ? error.message : String(error),
              searchUrl: searchUrl.toString()
            },
            null,
            2
          )
        }
      ],
      isError: true
    };
  }
}
