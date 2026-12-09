import axios from "axios"
import { uniq } from "lodash"
import moment from "moment"
import { useLocation } from "react-router"

import { isLocale, Locale } from "constants/translation"
import { FEGAObjectTypes } from "constants/wizardObject"
import type {
  BucketFile,
  FormDataFiles,
  ObjectDisplayValues,
  MetadataFormDetails,
  StepObject,
} from "types"

export const getObjectDisplayTitle = (
  objectType: string,
  objectData: Record<string, unknown>
): string => {
  const data = objectData as ObjectDisplayValues
  switch (objectType) {
    case FEGAObjectTypes.study:
      return data.descriptor?.studyTitle ?? ""
    default:
      return data.title ?? ""
  }
}

// Get Primary text for displaying item's title
export const getItemPrimaryText = (item: StepObject): string => {
  return item.displayTitle ? item.displayTitle : item.fileName ? item.fileName : ""
}

export const useQuery = (): URLSearchParams => {
  return new URLSearchParams(useLocation().search)
}

export const getAccessionIds = (objectType: string, objects?: StepObject[]): Array<string> => {
  if (objects) {
    const submissions = objects.filter(obj => obj.schema?.toLowerCase() === objectType)
    // SubmissionType Form: Add "- Title: " to accessionId, special case DAC form: add "- Main Contact:"
    // SubmissionType XML: Add "- File name: " to accessionId
    const accessionIds = submissions.map(obj => {
      const accessionId = obj.id
      const displayTitle = obj.displayTitle || ""
      let label = "Title"
      if (obj.schema === FEGAObjectTypes.dac) label = "Main Contact"
      if (obj.isXML) label = "File name"
      return `${accessionId} - ${label}: ${displayTitle}`
    })
    return accessionIds
  }
  return []
}

export const getOrigObjectType = (schema: string): string => {
  const objectType = schema.slice(schema.indexOf("-") + 1)
  return objectType
}

// Split pathname into its locale segment (if any) and the remaining path without leading slash
export const splitLocale = (pathname: string): { locale?: Locale; path: string } => {
  const [, firstSegment, ...rest] = pathname.split("/")
  return isLocale(firstSegment)
    ? { locale: firstSegment, path: rest.join("/") }
    : { path: pathname.replace(/^\//, "") }
}

export const localizePath = (locale: Locale, path: string): string => `/${locale}/${path}`

// Get unique "fileTypes" from Run form or Analysis form
export const getNewUniqueFileTypes = (
  objectAccessionId: string | null,
  formData: FormDataFiles
): { accessionId: string; fileTypes: string[] } | null => {
  if (formData.files?.length > 0 && objectAccessionId) {
    // Get unique fileTypes from current objectType and Add the new unique types fileTypes state in Redux
    const fileTypes = uniq(formData.files.map((file: { filetype: string }) => file.filetype))
    const objectWithFileTypes = { accessionId: objectAccessionId, fileTypes }
    return objectWithFileTypes
  }
  return null
}

// Convert Unix timestamp to Date
export const getConvertedDate = (timestamp: number): string => {
  const convertedDate = !isNaN(timestamp) ? moment.unix(timestamp).format("DD MMM, YYYY") : ""
  return convertedDate
}

// Check if it's a file or a folder (current path equals original file path)
export const isBucketFile = (files: BucketFile[], path: string) =>
  files.findIndex(file => file.path === path) > -1

// Check that submission's metadata exist and that it contains data at least at one of the keys
export const hasMetadata = (metadata: MetadataFormDetails | undefined): boolean => {
  return !!metadata && Object.values(metadata).some(item => Array.isArray(item) && item.length)
}

export const removeWhitespace = (item: string): string => {
  return item.replace(/\s+/g, "")
}

// Convert file size to human readable format
// inspiration from https://stackoverflow.com/a/18650828
// logarithm of bytes base 1024  Math.log(bytes)/Math.log(1024)
export const formatBytes = (bytes: number, decimals: number = 2) => {
  if (bytes === 0) return "0 Bytes"

  const base: number = 1024
  const d: number = decimals < 0 ? 0 : decimals
  const i: number = Math.floor(Math.log(bytes) / Math.log(base))
  const sizes = ["Bytes", "KiB", "MiB", "GiB", "TiB", "PiB", "EiB", "ZiB", "YiB"]

  return `${parseFloat((bytes / Math.pow(1024, i)).toFixed(d))} ${sizes[i]}`
}

export const isAxiosErrorWithStatus = (error: unknown, status: number): boolean => {
  return axios.isAxiosError(error) && error.response?.status === status
}

export const getHomeLink = () => {
  const isLoggedIn = Boolean(sessionStorage.getItem("user"))
  return isLoggedIn ? "/home" : "/"
}
