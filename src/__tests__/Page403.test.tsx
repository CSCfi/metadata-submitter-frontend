import { act } from "react"

import { screen, fireEvent } from "@testing-library/react"
import { http, HttpResponse } from "msw/http"
import { setupServer } from "msw/node"
import { MemoryRouter } from "react-router"

import App from "App"
import { renderWithProviders } from "utils/test-utils"

const restHandlers = [
  http.get("*/users", () => {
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

describe("Page403", () => {
  beforeAll(() => server.listen({ onUnhandledFrame: "bypass" }))
  afterEach(() => {
    server.resetHandlers()
    sessionStorage.clear()
  })
  afterAll(() => server.close())

  test("renders Page403 component", () => {
    renderWithProviders(
      <MemoryRouter initialEntries={["/error403"]}>
        <App />
      </MemoryRouter>
    )
    expect(screen.getByText("403 – FORBIDDEN")).toBeInTheDocument()
    expect(screen.getByTestId("403text")).toBeInTheDocument()
  })

  test("links to main page '/' if the user is not logged in", async () => {
    act(() => {
      renderWithProviders(
        <MemoryRouter initialEntries={[{ pathname: "/error403" }]}>
          <App />
        </MemoryRouter>
      )
    })
    expect(screen.getByText("403 – FORBIDDEN")).toBeInTheDocument()
    const button = screen.getByTestId("back-to-homepage")
    expect(button).toHaveAttribute("href", "/")
    fireEvent.click(button)
    expect(await screen.findByTestId("login-button")).toBeInTheDocument()
  })

  test("links to home page '/home' if the user is logged in", async () => {
    sessionStorage.setItem(
      "user",
      JSON.stringify({ id: "001", name: "Test User", projects: [{ projectId: "PROJECT1" }] })
    )
    act(() => {
      renderWithProviders(
        <MemoryRouter initialEntries={[{ pathname: "/error403" }]}>
          <App />
        </MemoryRouter>
      )
    })
    expect(screen.getByText("403 – FORBIDDEN")).toBeInTheDocument()
    const button = screen.getByTestId("back-to-homepage")
    expect(button).toHaveAttribute("href", "/home")
    fireEvent.click(button)
    expect(await screen.findByTestId("all-tab")).toBeInTheDocument()
  })
})
