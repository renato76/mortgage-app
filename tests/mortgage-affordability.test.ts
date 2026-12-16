import { afterEach, beforeAll, beforeEach, expect, jest, test } from '@jest/globals'
import { act, createElement } from 'react'
import { createRoot, Root } from 'react-dom/client'

const mockRouter = {
  isReady: true,
  query: {} as Record<string, string>,
  push: jest.fn(),
}

jest.mock('next/router', () => ({
  useRouter: () => mockRouter,
}))

const MortgageAffordability = require('../pages/mortgage-affordability').default as typeof import('../pages/mortgage-affordability').default

let container: HTMLDivElement
let root: Root

beforeAll(() => {
  Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true })
})

beforeEach(() => {
  mockRouter.query = {}
  container = document.createElement('div')
  document.body.appendChild(container)
  root = createRoot(container)
})

afterEach(() => {
  act(() => root.unmount())
  container.remove()
})

function renderPage() {
  act(() => root.render(createElement(MortgageAffordability)))
}

function enter(name: string, value: string) {
  const input = container.querySelector<HTMLInputElement>(`input[name="${name}"]`)!
  const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!
  act(() => {
    setter.call(input, value)
    input.dispatchEvent(new Event('input', { bubbles: true }))
  })
}

function submitDetails() {
  act(() => {
    container.querySelector('form')!.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }))
  })
}

test('requires valid mortgage details before continuing from a direct visit', () => {
  renderPage()

  expect(container.querySelector<HTMLInputElement>('input[name="price"]')!.value).toBe('')
  submitDetails()
  expect(container.querySelector('[role="alert"]')!.textContent).toContain('Enter all mortgage details')

  enter('price', '200000')
  enter('deposit', '210000')
  enter('termYears', '25')
  enter('interestRate', '0')
  submitDetails()
  expect(container.querySelector('[role="alert"]')!.textContent).toContain('deposit between zero and the property price')

  enter('deposit', '0')
  expect(container.textContent).toContain('£666.67')
  submitDetails()
  expect(container.textContent).toContain('Your financial situation')
})

test('prefills a passed scenario and recalculates when details are edited', () => {
  mockRouter.query = { price: '300000', deposit: '60000', term: '25', rate: '5' }
  renderPage()

  expect(container.querySelector<HTMLInputElement>('input[name="price"]')!.value).toBe('300000')
  expect(container.querySelector<HTMLInputElement>('input[name="deposit"]')!.value).toBe('60000')
  expect(container.querySelector<HTMLInputElement>('input[name="termYears"]')!.value).toBe('25')
  expect(container.querySelector<HTMLInputElement>('input[name="interestRate"]')!.value).toBe('5')
  expect(container.textContent).toContain('£1,403.02')

  enter('deposit', '100000')
  expect(container.textContent).toContain('£1,169.18')
  submitDetails()
  expect(container.textContent).toContain('Your financial situation')
})
