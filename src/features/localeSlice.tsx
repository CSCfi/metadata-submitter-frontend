import { createSlice, PayloadAction } from "@reduxjs/toolkit"

import { DefaultLocale, isLocale, Locale } from "constants/translation"
import { DispatchReducer } from "types"

const storedLocale = localStorage.getItem("locale")
const initialState: Locale = isLocale(storedLocale) ? storedLocale : DefaultLocale

const localeSlice = createSlice({
  name: "localeSlice",
  initialState,
  reducers: {
    setAppLocale: (_state, action: PayloadAction<Locale>) => action.payload,
  },
})

export const { setAppLocale } = localeSlice.actions
export default localeSlice.reducer

export const setLocale =
  (locale: Locale) =>
  (dispatch: (reducer: DispatchReducer) => void): void => {
    localStorage.setItem("locale", locale)
    dispatch(setAppLocale(locale))
  }
