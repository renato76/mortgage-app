// Load environment variables for tests
const suppressDotenvError = console.error
console.error = () => {} // Suppress dotenv logging
try {
  require('dotenv').config({ path: '.env.local' })
} catch (e) {
  // dotenv not available, that's ok
}
console.error = suppressDotenvError

// Ensure OPENAI_API_KEY is set for tests
if (!process.env.OPENAI_API_KEY) {
  // Try reading from .env.local manually if dotenv failed
  const fs = require('fs')
  const path = require('path')
  try {
    const envFile = fs.readFileSync(path.join(process.cwd(), '.env.local'), 'utf-8')
    const match = envFile.match(/OPENAI_API_KEY=(.+)/)
    if (match) {
      process.env.OPENAI_API_KEY = match[1].trim()
    }
  } catch (e) {
    // Ignore if file doesn't exist
  }
}

// Jest setup file for Next.js 15 compatibility
// Polyfill global objects that Next.js uses

if (typeof global.Request === 'undefined') {
  global.Request = class Request {}
}

if (typeof global.Response === 'undefined') {
  global.Response = class Response {}
}

if (typeof global.fetch === 'undefined') {
  global.fetch = jest.fn()
}

// Suppress console output in tests unless explicitly needed
const originalError = console.error
const originalWarn = console.warn

beforeAll(() => {
  console.error = jest.fn((...args) => {
    if (
      typeof args[0] === 'string' &&
      (args[0].includes('Warning: ReactDOM.render') ||
        args[0].includes('Not implemented: HTMLFormElement.prototype.submit'))
    ) {
      return
    }
    originalError.call(console, ...args)
  })

  console.warn = jest.fn((...args) => {
    if (
      typeof args[0] === 'string' &&
      args[0].includes('Warning:')
    ) {
      return
    }
    originalWarn.call(console, ...args)
  })
})

afterAll(() => {
  console.error = originalError
  console.warn = originalWarn
})
