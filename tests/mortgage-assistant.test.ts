import { expect, jest, test } from '@jest/globals'
import { act, createElement } from 'react'
import { createRoot } from 'react-dom/client'
import { renderToStaticMarkup } from 'react-dom/server'

const mockPush = jest.fn()

jest.mock('next/router', () => ({
  useRouter: () => ({ push: mockPush }),
}))

const MortgageAssistant = require('../pages/mortgage-assistant').default as typeof import('../pages/mortgage-assistant').default

test('assistant shows the conversation without results or calculator fields initially', () => {
  const html = renderToStaticMarkup(createElement(MortgageAssistant))

  expect(html).toContain('Mortgage Assistant')
  expect(html).toContain('Mortgage conversation')
  expect(html).not.toContain('Mortgage results')
  expect(html).not.toContain('name="price"')
  expect(html).not.toContain('Homewise')
})

test('initial calculation links to affordability with its mortgage details', async () => {
  Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true })
  const inputs = { price: 300000, deposit: 60000, termYears: 25, interestRate: 5 }
  const fetchMock = jest.spyOn(globalThis, 'fetch').mockResolvedValue({
    ok: true,
    json: async () => ({
      state: 'complete',
      originalInputs: inputs,
      mortgageResults: { monthlyPayment: 1403, capitalPaid: 240000, interestPaid: 180000, totalCost: 420000 },
      ctaPrompt: { type: 'scenario_comparison', question: '', options: [] },
    }),
  } as Response)
  const container = document.createElement('div')
  document.body.appendChild(container)
  const root = createRoot(container)

  try {
    await act(async () => root.render(createElement(MortgageAssistant)))
    expect(container.querySelector('a[href^="/mortgage-affordability"]')).toBeNull()
    const sendButton = Array.from(container.querySelectorAll('button')).find((button) => button.textContent === 'Send')!
    expect(sendButton.disabled).toBe(true)
    const calculate = Array.from(container.querySelectorAll('button'))
      .find((button) => button.textContent?.includes('Calculate mortgage repayments'))!
    await act(async () => calculate.click())

    for (const value of ['300000', '60000', '25', '5']) {
      const input = container.querySelector<HTMLInputElement>('input[aria-label="Message"]')!
      const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!
      await act(async () => {
        setter.call(input, value)
        input.dispatchEvent(new Event('input', { bubbles: true }))
      })
      expect(sendButton.disabled).toBe(false)
      const send = Array.from(container.querySelectorAll('button')).find((button) => button.textContent === 'Send')!
      await act(async () => send.click())
      expect(sendButton.disabled).toBe(true)
    }

    const link = container.querySelector<HTMLAnchorElement>('a[href^="/mortgage-affordability"]')!
    expect(link.textContent).toContain('Check affordability')
    const url = new URL(link.href)
    expect(Object.fromEntries(url.searchParams)).toEqual({
      price: '300000', deposit: '60000', term: '25', rate: '5',
    })
    expect(Array.from(container.querySelectorAll('button'))
      .some((element) => element.textContent === 'Check affordability')).toBe(false)
  } finally {
    act(() => root.unmount())
    container.remove()
    fetchMock.mockRestore()
  }
})