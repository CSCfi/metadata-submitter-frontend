import { Dispatch } from "react"

import { AnyAction, ThunkDispatch } from "@reduxjs/toolkit"
import { TypedUseSelectorHook, useDispatch, useSelector } from "react-redux"
import { useLocation } from "react-router"

import type { RootState } from "../rootReducer"
import type { AppDispatch } from "../store"

import type { Locale } from "constants/translation"
import { splitLocale } from "utils"

// Use throughout your app instead of plain `useDispatch` and `useSelector`
export const useAppDispatch = (): Dispatch<AnyAction> &
  ThunkDispatch<unknown, null, AnyAction> &
  ThunkDispatch<unknown, undefined, AnyAction> => useDispatch<AppDispatch>()
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector

export const useLocale = (): Locale => {
  const { pathname } = useLocation()
  const storedLocale = useAppSelector(state => state.locale)
  return splitLocale(pathname).locale ?? storedLocale
}
