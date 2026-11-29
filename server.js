import app from './api/index.js'

const PORT = Number(process.env.PORT || 5000)

app.listen(PORT, '127.0.0.1', () => {
  console.log(`TrustHire Node API running at http://127.0.0.1:${PORT}`)
})
