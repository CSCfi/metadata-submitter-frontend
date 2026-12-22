import { act } from "react"

import { screen, waitFor, fireEvent } from "@testing-library/react"
import { userEvent } from "@testing-library/user-event"
import { http } from "msw/http"
import { setupServer } from "msw/node"
import { vi } from "vitest"

import WizardFillObjectDetailsForm from "../components/SubmissionWizard/WizardForms/WizardFillObjectDetailsForm"

import { rorTypes } from "constants/query"
import { SDObjectTypes } from "constants/wizardObject"
import { corsJsonResponse, renderWithProviders } from "utils/test-utils"

vi.mock("../schemas/submission.json", () => ({
  default: {
    title: "Submission",
    type: "object",
    properties: {
      metadata: {
        type: "object",
        properties: {
          affiliation: { type: "string", title: "Organisation" },
          publisher: { type: "string", title: "Publisher Name" },
          funder: { type: "string", title: "Funder Name" },
        },
      },
    },
  },
}))

// --- Mock data ---

const mockOrganisations = [
  {
    id: "https://ror.org/01",
    names: [{ lang: "en", types: ["ror_display"], value: "Test organization" }],
    types: ["funder", "healthcare"],
  },
  {
    id: "https://ror.org/02",
    names: [{ lang: null, types: ["ror_display"], value: "Mock Org" }],
    types: ["education", "funder", "healthcare"],
  },
  {
    id: "https://ror.org/00rz4p908",
    names: [
      { lang: "en", types: ["ror_display"], value: "Karl Marx Higher Institute of Economics" },
    ],
    types: ["education"],
  },
  {
    id: "https://ror.org/020cpqb94",
    names: [
      { lang: "en", types: ["ror_display"], value: "Hospital District of Helsinki and Uusimaa" },
    ],
    types: ["education", "healthcare"],
  },
  {
    id: "https://ror.org/02b2dcj06",
    names: [{ lang: "en", types: ["ror_display"], value: "Nokian Tyres (Finland)" }],
    types: ["company"],
  },
]

// --- Helpers shared by the mock server and the tests ---

const getSearchTerm = (url: string) => new URL(url).searchParams.get("query") ?? ""

const getTypes = (url: string) => {
  if (url.includes("types"))
    return (
      new URL(url).searchParams
        .get("filter")
        ?.replace(/types:/g, "")
        .split(",")
        .filter(Boolean) ?? []
    )
}

const getPublisherOptions = (term: string) =>
  mockOrganisations
    .filter(
      item =>
        item.names.some(name => name.value.toLowerCase().includes(term.toLowerCase())) &&
        item.types.some(type => rorTypes.includes(type))
    )
    .map(item => item.names[0].value)

let sentQuery = ""

// --- Mock ROR API ---
const restHandlers = [
  // Affiliation, Publisher, Funder autocomplete query
  http.get("https://api.ror.org/v2/organizations", ({ request }) => {
    if (!new URL(request.url).searchParams.has("query")) return

    sentQuery = request.url
    const searchTerm = getSearchTerm(request.url)
    const types = getTypes(request.url)

    if (searchTerm === null) return

    return corsJsonResponse({
      items: mockOrganisations.filter(
        item =>
          item.names.some(name => name.value.toLowerCase().includes(searchTerm.toLowerCase())) &&
          (types?.length === 0 || item.types?.some(type => types?.includes(type)))
      ),
    })
  }),
]

const server = setupServer(...restHandlers)

describe("ROR autocomplete fields", () => {
  beforeAll(() => server.listen({ onUnhandledFrame: "bypass" }))
  beforeEach(() => (sentQuery = ""))
  afterEach(() => server.resetHandlers())
  afterAll(() => server.close())

  describe("Test autocomplete on affiliation field", () => {
    test("should render autocomplete field if schema has 'affiliation' property", async () => {
      act(() => {
        renderWithProviders(<WizardFillObjectDetailsForm />, {
          preloadedState: {
            objectType: SDObjectTypes.publicMetadata,
          },
        })
      })
      await waitFor(() => {
        const autocomplete = screen.getByTestId("affiliation-inputField")
        expect(autocomplete).toBeInTheDocument()
      })
    })
    test("should search for affiliations", async () => {
      act(() => {
        renderWithProviders(<WizardFillObjectDetailsForm />, {
          preloadedState: {
            objectType: SDObjectTypes.publicMetadata,
          },
        })
      })
      const autocomplete = (await waitFor(() =>
        screen.getByTestId("affiliation-inputField")
      )) as HTMLInputElement
      act(() => {
        autocomplete.focus()
        // Assign value to autocomplete field
        fireEvent.change(autocomplete, { target: { value: "test" } })
      })
      expect(autocomplete.value).toEqual("test")
      //Find loading indicator
      await waitFor(() => screen.getByRole("progressbar"))
      // Find options wrapper
      await waitFor(() => screen.getByRole("presentation"))
      // Wait for dropdown result to appear
      await screen.findByText(mockOrganisations[0].names[0].value)
      // Select first option
      await userEvent.keyboard("{arrowdown}")
      await userEvent.keyboard("{enter}")
      expect(autocomplete.value).toEqual(mockOrganisations[0].names[0].value)
    })
  })

  describe("Publisher autocomplete", () => {
    test("should render autocomplete field if schema has 'publisher' property", async () => {
      act(() => {
        renderWithProviders(<WizardFillObjectDetailsForm />, {
          preloadedState: {
            objectType: SDObjectTypes.publicMetadata,
          },
        })
      })
      expect(await waitFor(() => screen.getByTestId("publisher-inputField"))).toBeInTheDocument()
    })

    test("should suggest publishers by typing and show the chosen one in the field", async () => {
      act(() => {
        renderWithProviders(<WizardFillObjectDetailsForm />, {
          preloadedState: {
            objectType: SDObjectTypes.publicMetadata,
          },
        })
      })
      const autocomplete = (await waitFor(() =>
        screen.getByTestId("publisher-inputField")
      )) as HTMLInputElement
      expect(autocomplete.value).toEqual("")

      const typedIn = "k"
      act(() => {
        autocomplete.focus()
        fireEvent.change(autocomplete, { target: { value: typedIn } })
      })
      expect(autocomplete.value).toEqual(typedIn)

      // Typed text and hidden types are sent to ROR
      await waitFor(() => expect(getSearchTerm(sentQuery)).toBe(typedIn))
      expect(getTypes(sentQuery)).toEqual(rorTypes)

      // Match the mock data for the typed text
      const expected = getPublisherOptions(typedIn)
      expect(expected).toHaveLength(3)
      await screen.findByText(expected[0])
      const shown = screen.getAllByRole("option").map(option => option.textContent)
      expect(shown).toEqual(expected)
      expect(shown).not.toContain("Nokian Tyres (Finland)")

      // Select the second option
      await userEvent.keyboard("{arrowdown}")
      await userEvent.keyboard("{arrowdown}")
      await userEvent.keyboard("{enter}")
      expect(autocomplete.value).toEqual(expected[1])
    })

    test("should show no publishers when nothing matches", async () => {
      act(() => {
        renderWithProviders(<WizardFillObjectDetailsForm />, {
          preloadedState: {
            objectType: SDObjectTypes.publicMetadata,
          },
        })
      })
      const autocomplete = (await waitFor(() =>
        screen.getByTestId("publisher-inputField")
      )) as HTMLInputElement

      act(() => {
        autocomplete.focus()
        fireEvent.change(autocomplete, { target: { value: "zzz" } })
      })

      await waitFor(() => expect(autocomplete.value).toBe("zzz"))
      await waitFor(() => expect(screen.queryAllByRole("option")).toHaveLength(0))
    })
  })
  describe("Test funder autocomplete field", () => {
    test("should use ror autocomplete for funder field", async () => {
      act(() => {
        renderWithProviders(<WizardFillObjectDetailsForm />, {
          preloadedState: {
            objectType: SDObjectTypes.publicMetadata,
          },
        })
      })

      const funder = (await waitFor(() =>
        screen.getByTestId("funder-inputField")
      )) as HTMLInputElement

      act(() => {
        funder.focus()
        fireEvent.change(funder, { target: { value: "helsinki" } })
      })
      expect(funder.value).toBe("helsinki")

      // Select the mock option containing helsinki
      await screen.findByText("Hospital District of Helsinki and Uusimaa")
      await userEvent.keyboard("{arrowdown}")
      await userEvent.keyboard("{enter}")
      expect(funder.value).toContain("Helsinki and Uusimaa")
    })
  })
})
