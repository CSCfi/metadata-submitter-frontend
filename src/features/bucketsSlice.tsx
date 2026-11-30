import { createSlice, PayloadAction } from "@reduxjs/toolkit"

import type { Bucket } from "types"

const initialState: Bucket[] = []

const bucketsSlice = createSlice({
  name: "buckets",
  initialState,
  reducers: {
    setBuckets: (_state, action: PayloadAction<string[]>) => {
      return action.payload.map(bucket => ({
        bucketName: bucket,
        files: [],
      }))
    },
    addFiles: (state, action: PayloadAction<Bucket>) => {
      const bucket = state.find(element => element.bucketName === action.payload.bucketName)
      if (bucket) bucket.files = action.payload.files // The Immer library handles immutability
    },
  },
})

export const { setBuckets, addFiles } = bucketsSlice.actions
export default bucketsSlice.reducer
