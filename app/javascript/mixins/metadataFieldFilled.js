// Is the field of one attribute of the Edit form filled? Used by the live Recommended badges
// (recommended_badges_controller.js) and the live completeness bar (completeness_bar_controller.js).
//
// Same idea as SubmissionInputsHelper#metadata_value_blank?, read from the inputs sent with the form
// (name submission[attribute]...): a text, a chosen option, a list row not empty.
// An agent field is filled only when an agent is chosen (hidden input submission[attribute][row][id]),
// not while a name is searched or a new agent is being created.
//   field: the block of the attribute (SubmissionsHelper#attribute_form_group_container)
export function metadataFieldFilled (field, attribute, agent) {
  const prefix = `submission[${attribute}]`
  return Array.from(field.querySelectorAll('input, select, textarea')).some((input) => {
    const name = input.name || ''
    if (!name.startsWith(prefix) || input.disabled) return false
    if (agent) return /^\[[^\]]*\]\[id\]$/.test(name.slice(prefix.length)) && input.value.trim() !== ''
    if (input.type === 'checkbox' || input.type === 'radio') return input.checked
    if (input instanceof HTMLSelectElement) return Array.from(input.selectedOptions).some((option) => option.value.trim() !== '')
    return input.value.trim() !== ''
  })
}
