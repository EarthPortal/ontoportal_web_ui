module RecommenderHelper

  def edit_recommender_button
    regular_button('edit-recommender', t('recommender.edit'), variant: 'primary') do |btn|
      btn.icon_left do
        inline_svg_tag "edit.svg"
      end
    end
  end

  def recommendation_ontologies_set(recommendation)
    ontologies = Array(recommendation[:ontologies])
    portal_id = ontologies.first&.dig(:id)
    content_tag :div, class: 'd-flex align-items-center justify-content-between' do
      links = content_tag :div, class: 'd-flex flex-column' do
        ontologies.map do |ontology|
          config = ontology_portal_config(ontology[:id])&.last || internal_portal_config(ontology[:id]) || {}
          label = ontology[:acronym]
          link_to federation_link(id: ontology[:id], title: label, color: config[:color], name: config[:name]), ontoportal_ui_link(ontology[:id])
        end.join.html_safe
      end
      links + federation_buttons([portal_id].compact)
    end
  end

  def recommendation_ontology_link(recommendation)
    ontology = recommendation[:ontologies].first
    other_sources = Array(recommendation[:sources]).map { |s| s[:id] }
    other_sources.reject! { |id| id.include?(portal_name.downcase) } if other_sources.size.eql?(1)
    config = ontology_portal_config(ontology[:id])&.last || internal_portal_config(ontology[:id]) || {}
    label = ontology[:acronym]
    tooltip = federated_from_tooltip(other_sources.presence || [ontology[:id]])
    content_tag :div, class: 'd-flex align-items-center justify-content-between' do
      out = link_to federation_link(id: ontology[:id], title: label, color: config[:color], name: config[:name], tooltip: tooltip), ontoportal_ui_link(ontology[:id])
      out += federation_buttons(other_sources)
      out
    end
  end

end
