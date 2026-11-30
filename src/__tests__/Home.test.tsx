import { screen } from "@testing-library/react"
import { http, HttpResponse } from "msw/http"
import { setupServer } from "msw/node"
import { MemoryRouter } from "react-router"

import App from "App"
import { addApiPrefix } from "utils/getConfig"
import { renderWithProviders } from "utils/test-utils"

const prefixedPath: string = await addApiPrefix("/v1/users")

const restHandlers = [
  http.get(prefixedPath, () => {
    return HttpResponse.json({
      user_id: "001",
      user_name: "Test User",
      projects: [{ project_id: "PROJECT1" }],
    })
  }),
  http.get("*/submissions", () => {
    return HttpResponse.json({})
  }),
]

const server = setupServer(...restHandlers)

describe("HomePage", () => {
  beforeAll(() => server.listen({ onUnhandledFrame: "bypass" }))
  afterEach(() => server.resetHandlers())
  afterAll(() => server.close())

  beforeEach(() => {
    renderWithProviders(
      <MemoryRouter initialEntries={["/en/home"]}>
        <App />
      </MemoryRouter>
    )
  })

  test("should render its content correctly", async () => {
    expect(await screen.findByTestId("all-tab")).toBeInTheDocument()
    expect(screen.getByTestId("draft-tab")).toBeInTheDocument()
    expect(screen.getByTestId("published-tab")).toBeInTheDocument()
    expect(screen.getByTestId("link-create-submission")).toBeInTheDocument()
  })
})
