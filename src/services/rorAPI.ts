import createApiClient from "./apiClient"

import { rorTypes } from "constants/query"
import { APIResponse, RORSearchResponse } from "types"

const apiPath = "https://api.ror.org"
const api = createApiClient(apiPath)

// Only selected fields are used from the ROR v2 search response, see types/index.ts

const getOrganisations = (searchTerm: string): Promise<APIResponse<RORSearchResponse>> => {
  const types = rorTypes.map(item => `types:${item}`).join(",") as string

  return api.get("/v2/organizations", {
    params: {
      query: searchTerm,
      filter: types,
    },
  })
}

export default {
  getOrganisations,
}
