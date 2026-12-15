import { Controller } from '@hotwired/stimulus'
import { metadataFieldFilled } from '../mixins/metadataFieldFilled'

// Connects to data-controller="completeness-bar" (submissions/_completeness_bar.html.haml, in the Edit form)
//
// Live completeness bar of the Edit page: the percentage of the counted fields that are filled, and its color from the
// Recommended fields filled. The fields and their saved state come from SubmissionInputsHelper#completeness_fields;
// this controller updates the bar while the author
// fills or empties a field, with the same rule and the same events as the Recommended badges
// (recommended_badges_controller.js): a field is checked again only after the author used it,
// the other fields (e.g. the ones of the tabs not opened) keep their saved state.
//
// Display only: it reads the values of the fields, it never changes them, and nothing of it is sent with the form.
export default class extends Controller {
  // { attribute: { filled: true/false, agent: true/false, recommended: true/false } }
  static values = { fields: Object }

  connect () {
    this.form = this.element.closest('form')
    if (!this.form) return

    this.states = Object.fromEntries(Object.entries(this.fieldsValue).map(([attribute, field]) => [attribute, field.filled]))
    this.usedFields = new WeakSet()
    this.markUsed = this.#markUsed.bind(this)
    this.valueChanged = this.#valueChanged.bind(this)

    // capture phase: the field is marked before its own actions run (e.g. the delete button removes its list row)
    this.form.addEventListener('click', this.markUsed, true)
    this.form.addEventListener('keydown', this.markUsed, true)
    // typing, a choice in a select, a date chosen in the calendar
    this.form.addEventListener('input', this.valueChanged)
    this.form.addEventListener('change', this.valueChanged)
    // a list row added or removed, an agent chosen or removed (turbo frame content replaced)
    this.observer = new MutationObserver(this.#contentChanged.bind(this))
    this.observer.observe(this.form, { childList: true, subtree: true })
  }

  disconnect () {
    if (!this.form) return

    this.form.removeEventListener('click', this.markUsed, true)
    this.form.removeEventListener('keydown', this.markUsed, true)
    this.form.removeEventListener('input', this.valueChanged)
    this.form.removeEventListener('change', this.valueChanged)
    this.observer.disconnect()
  }

  #markUsed (event) {
    const field = this.#countedField(event.target)
    if (field) this.usedFields.add(field)
  }

  #valueChanged (event) {
    const field = this.#countedField(event.target)
    if (!field) return

    this.usedFields.add(field)
    this.#refresh(field)
  }

  #contentChanged (mutations) {
    const fields = new Set()
    mutations.forEach((mutation) => {
      const field = this.#countedField(mutation.target)
      if (field && this.usedFields.has(field)) fields.add(field)
    })
    fields.forEach((field) => this.#refresh(field))
  }

  // The block of one attribute (SubmissionsHelper#attribute_form_group_container, id submission<attribute>_from_group_input),
  // only if the attribute is counted in the completeness
  #countedField (node) {
    const element = node instanceof Element ? node : node?.parentElement
    const field = element?.closest('[id$="_from_group_input"]')
    return field && this.#attribute(field) ? field : null
  }

  #attribute (field) {
    const match = field.id.match(/^submission(.+)_from_group_input$/)
    return match && Object.prototype.hasOwnProperty.call(this.fieldsValue, match[1]) ? match[1] : null
  }

  #refresh (field) {
    const attribute = this.#attribute(field)
    const filled = metadataFieldFilled(field, attribute, this.fieldsValue[attribute].agent)
    if (this.states[attribute] === filled) return

    this.states[attribute] = filled
    this.#render()
  }

  // Same display as Display::ProgressBarComponent
  #render () {
    const states = Object.values(this.states)
    const percent = Math.round(states.filter(Boolean).length * 100 / states.length)
    const text = this.element.querySelector('.progress-bar-component-text')
    const progress = this.element.querySelector('.progress-bar-component-progress')
    if (text) text.textContent = `${percent}%`
    if (progress) progress.style.width = `${percent}%`

    this.element.classList.remove('completeness-low', 'completeness-medium', 'completeness-high')
    this.element.classList.add(`completeness-${this.#level()}`)
  }

  // Color from the Recommended fields only (not from the percentage shown), same rule as
  // SubmissionInputsHelper#completeness_level: all filled: high (green); more than 50%: medium (yellow); else: low (orange)
  #level () {
    const recommended = Object.keys(this.states).filter((attribute) => this.fieldsValue[attribute].recommended)
    if (recommended.length === 0) return 'low'

    const filled = recommended.filter((attribute) => this.states[attribute]).length
    if (filled === recommended.length) return 'high'
    return filled * 100 / recommended.length > 50 ? 'medium' : 'low'
  }
}
