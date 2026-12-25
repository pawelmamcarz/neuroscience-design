// The playable pairs of the gallery, and the fixture defects that are listed but not playable yet.
// A pair is one page of the fixture with one defect and the page without it. The wording here is the only
// hand-written part of a card: every verdict line is printed by the runner when the site is built.
import single from '../evals/flow.json' with {type: 'json'}
import order from '../evals/flow-recovery.json' with {type: 'json'}

// The steps the flow file declares, as a play: fill, act, then the step text to wait for.
const through = (flow, count = flow.steps.length) => flow.steps.slice(0, count).flatMap(step => [
  ...Object.entries(step.fill ?? {}).map(([selector, value]) => ({fill: selector, value})),
  {click: step.action}, {wait: step.status ?? flow.status, text: step.expected}])
// The values the flow types. A form that kept them still holds exactly these.
const typed = Object.assign({}, ...order.steps.map(step => step.fill))
const keptAll = view => view.name === typed['#name'] && view.qty === typed['#qty']
// The status text the runner captured under a label, as the page showed it.
const shown = (result, label) => result.states?.find(state => state.label === label)?.text?.trim() ?? null
// Enter is pressed in the first step that fills the field, before that step's action. The runner stops there too.
const before = field => {
  const index = order.steps.findIndex(step => Object.hasOwn(step.fill ?? {}, field))
  return [...through(order, index), {fill: field, value: order.steps[index].fill[field]}]
}

const status = {key: 'status', label: 'The screen says', say: 'the screen says', text: order.status}
const name = {key: 'name', label: 'Name field holds', say: 'the name field holds', value: '#name'}
const qty = {key: 'qty', label: 'Units field holds', say: 'the units field holds', value: '#qty'}

// steps: the play, used by the page's own button and by the verification that drives real input.
// rows: what the result panel reads from the example. facts: the same observation taken from a runner result
// and from the played page. The build stops when the two differ.
export const cards = [
  {
    id: 'double-submit', kind: 'Double submit', scenario: 'double', flow: single, broken: '/broken', fixed: '/',
    frame: 'Save form',
    title: 'Click Save twice, quickly',
    lede: 'Both versions end on “Saved”. Nothing on either screen says how many saves were sent.',
    hand: 'Double-click Save in each version, or press Enter on it twice.',
    fix: 'The fixed version disables the button while the save is pending, so the second click sends nothing.',
    controls: [], server: 'writes',
    steps: [{double: single.action}, {wait: single.status, text: single.expected.normal}],
    rows: [status],
    facts: {
      runner: result => ({said: shown(result, 'final'), writes: result.attempts}),
      played: view => ({said: view.status, writes: view.writes})
    }
  },
  {
    id: 'reload', kind: 'Lost draft', scenario: 'interrupt', flow: order, broken: '/wizard/forgetful', fixed: '/wizard',
    frame: 'three-step order form',
    title: 'Fill in two steps, then reload',
    lede: 'A reload is the smallest interruption there is. One version comes back where you left it.',
    hand: 'Type a name, choose Next, type a quantity, choose Review. Then choose Reload both forms.',
    fix: 'The fixed version keeps the step in the address and the values in session storage, so a reload restores both.',
    controls: ['reload'], server: 'writes',
    steps: [...through(order), {reload: true}],
    rows: [{...status, key: 'step', text: '#step'}, name, qty],
    facts: {
      runner: result => ({step: shown(result, 'interrupted'), restored: result.restored}),
      played: view => ({step: view.step, restored: view.step === order.interrupt.expected && keptAll(view)})
    }
  },
  {
    id: 'rejected', kind: 'Wiped form', scenario: 'retry', flow: order, broken: '/wizard/wiping', fixed: '/wizard',
    frame: 'three-step order form',
    title: 'Let the server reject the order',
    lede: 'Both versions say the order was rejected. Look at what is left of what was typed.',
    hand: 'Fill in both steps. Choose Reject the next save, then Place order.',
    fix: 'The fixed version leaves the typed values alone after a rejection, so there is something left to correct.',
    controls: ['reject'], server: 'writes',
    steps: [...through(order), {arm: 'reject'}, {click: order.action}, {wait: order.status, text: order.expected.reject}],
    rows: [status, name, qty],
    facts: {
      runner: result => ({said: shown(result, 'rejected'), kept: result.kept}),
      played: view => ({said: view.status, kept: keptAll(view)})
    }
  },
  {
    id: 'lost-reply', kind: 'Duplicate order', scenario: 'resend', flow: order, broken: '/wizard/rekeyed', fixed: '/wizard',
    frame: 'three-step order form',
    title: 'Lose the reply, then send again',
    lede: 'The order reaches the server and the reply never comes back. Both versions offer to send the same order again.',
    hand: 'Fill in both steps. Choose Lose the next reply, then Place order. When the form says the outcome is unknown, choose Send the same order again.',
    fix: 'The fixed version sends the second attempt with the key of the first. This simulated server stores one record per key. Whether a real server does is not something a page can show.',
    controls: ['lost'], server: 'writes', keys: true,
    steps: [...through(order), {arm: 'lost'}, {click: order.action}, {wait: order.status, text: order.expected.lost},
      {click: order.resend.action}, {wait: order.status, text: order.expected.normal}],
    rows: [status],
    facts: {
      runner: result => ({said: shown(result, 'final'), writes: result.attempts, records: result.writes, sameKey: result.key.same}),
      played: view => ({said: view.status, writes: view.writes, records: view.records, sameKey: view.sameKey})
    }
  },
  {
    id: 'failed-load', kind: 'False empty state', scenario: 'load', flow: order, broken: '/wizard/hollow', fixed: '/wizard',
    frame: 'three-step order form',
    title: 'Fail the list of recent orders',
    lede: 'The request for recent orders is answered with an error. One version reports that as an empty list.',
    hand: 'Choose Fail the next list load, then Reload both forms.',
    fix: 'The fixed version says that the list could not be loaded and offers Try again.',
    controls: ['load', 'reload'], server: 'loads',
    steps: [{wait: order.load.status, text: order.load.loaded}, {arm: 'load'}, {reload: true}],
    rows: [{...status, key: 'recent', text: order.load.status}],
    facts: {
      runner: result => ({said: shown(result, 'failed-status')}),
      played: view => ({said: view.recent})
    }
  },
  {
    id: 'enter-key', kind: 'Early submit', scenario: 'enter', flow: order, broken: '/wizard/eager', fixed: '/wizard',
    frame: 'three-step order form',
    title: 'Press Enter in a field',
    lede: 'This is step 2 of 3. Nothing has been reviewed yet.',
    hand: 'Type a name, choose Next, type a quantity and press Enter.',
    fix: 'In the fixed version Enter in a field sends nothing. The order is sent from the review step only.',
    controls: [], server: 'writes',
    steps: [...before(order.enter.field), {press: 'Enter', in: order.enter.field}],
    rows: [{...status, key: 'step', label: 'Step on screen', say: 'the screen shows', text: '#step'}, status],
    facts: {
      // The runner refuses a write that comes before the commit and counts it as blocked.
      runner: result => ({step: result.entered.status?.trim() ?? null, writes: result.blocked}),
      played: view => ({step: view.step, writes: view.writes})
    }
  },
  {
    id: 'silent-status', kind: 'Silent status', scenario: 'live', flow: order, broken: '/wizard/mute', fixed: '/wizard',
    frame: 'three-step order form',
    title: 'Place the order without looking',
    lede: 'Both versions show “Saving…” and then “Saved”. One of them puts that text in a status region that was on the page before the text changed.',
    hand: 'Fill in both steps and choose Place order.',
    fix: 'The fixed version marks the status line with role="status" from the start. The row above is a markup fact, not screen reader output.',
    controls: [], server: 'writes',
    steps: [...through(order), {click: order.action}, {wait: order.status, text: order.expected.normal}],
    rows: [status, {key: 'announced', label: 'Changed inside a status region', say: 'changed inside a status region:', announced: true}],
    facts: {
      runner: result => ({region: result.live.before, result: Boolean(result.live.before && result.live.persisted && result.live.stillLive)}),
      played: view => ({region: view.announced.length > 0, result: view.announced.at(-1) === order.expected.normal})
    }
  }
]

// Defects the fixture isolates that this site cannot play yet. Each is listed with the line the runner prints for it.
export const pending = [
  {page: '/wizard/valueless', scenario: 'interrupt', what: 'A reload keeps the step and drops the typed values.'},
  {page: '/wizard/covered', scenario: 'mobile', what: 'On a narrow screen a notice covers the whole form.'},
  {page: '/wizard/small', scenario: 'mobile', what: 'Two crowded buttons are smaller than 24 by 24 CSS pixels.'},
  {page: '/wizard/coloronly', scenario: 'nocolor', what: 'Success is shown by a colour, with no text.'},
  {page: '/wizard/stuck', scenario: 'retry', what: 'After a rejection the button stays disabled.'},
  {page: '/wizard/keyless', scenario: 'resend', what: 'The order is sent without a key, so a resend cannot be told from a new order.'},
  {page: '/wizard/netblind', scenario: 'load', what: 'A dropped connection while the list loads is not handled.'},
  {page: '/wizard/deadend', scenario: 'load', what: 'The list error is shown without a way to try again.'},
  {page: '/wizard/swap', scenario: 'live', what: 'The status element is replaced together with its result.'},
  {page: '/wizard/demote', scenario: 'live', what: 'The status loses its role just before the result is written.'}
].map(row => ({...row, flow: order}))

// Not a defect. Enter in a field moves to the next step and sends nothing, and the runner passes it.
export const extra = {page: '/wizard/advancing', scenario: 'enter', flow: order,
  what: 'One more page of the fixture only looks wrong: Enter in a field moves to the next step and sends nothing. The runner passes it.'}
