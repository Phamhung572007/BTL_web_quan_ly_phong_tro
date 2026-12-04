import { createSlice } from '@reduxjs/toolkit'

const now = new Date()
const taoDongTrong = () => ({ dienCu: '', dienMoi: '', nuocCu: '', nuocMoi: '', ghiChu: '' })

const chiSoDienNuocSlice = createSlice({
  name: 'chiSoDienNuoc',
  initialState: {
    period: { thang: now.getMonth() + 1, nam: now.getFullYear() },
    bulkMode: false,
    bulkRows: {},
    bulkErrors: {},
  },
  reducers: {
    setMeterPeriod(state, action) {
      state.period = action.payload
      state.bulkRows = {}
      state.bulkErrors = {}
    },
    setBulkMode(state, action) {
      state.bulkMode = action.payload
    },
    initializeBulkRows(state, action) {
      const rows = {}
      for (const roomId of action.payload) rows[roomId] = state.bulkRows[roomId] || taoDongTrong()
      state.bulkRows = rows
    },
    updateBulkField(state, action) {
      const { roomId, field, value } = action.payload
      state.bulkRows[roomId] ||= taoDongTrong()
      state.bulkRows[roomId][field] = value
    },
    setBulkRowErrors(state, action) {
      const { roomId, errors } = action.payload
      if (Object.keys(errors).length) state.bulkErrors[roomId] = errors
      else delete state.bulkErrors[roomId]
    },
    clearBulkDraft(state) {
      state.bulkRows = {}
      state.bulkErrors = {}
    },
  },
})

export const {
  setMeterPeriod,
  setBulkMode,
  initializeBulkRows,
  updateBulkField,
  setBulkRowErrors,
  clearBulkDraft,
} = chiSoDienNuocSlice.actions

export default chiSoDienNuocSlice.reducer
