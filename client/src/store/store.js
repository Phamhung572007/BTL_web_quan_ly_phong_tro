import { configureStore } from '@reduxjs/toolkit'
import chiSoDienNuocReducer from './chiSoDienNuocSlice.js'

export const store = configureStore({
  reducer: {
    chiSoDienNuoc: chiSoDienNuocReducer,
  },
})
